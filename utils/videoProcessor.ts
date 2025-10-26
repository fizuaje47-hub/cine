// --- Constants for optimization ---
// The ideal duration of a video segment to analyze.
const TARGET_ANALYSIS_DURATION_S = 15;
// The minimum video duration required for analysis.
const MIN_DURATION_S = 1;

/**
 * Extracts a specified number of frames from a video file.
 * This process is optimized to handle videos of various lengths. For longer videos,
 * it analyzes a representative segment from the middle to ensure relevance.
 * @param videoFile The video file to process.
 * @param frameCount The number of frames to extract.
 * @returns A promise that resolves to an array of base64-encoded JPEG image strings.
 */
export function extractFramesFromVideo(videoFile: File, frameCount: number): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const frames: string[] = [];

    if (!context) {
      return reject(new Error('Canvas context is not available.'));
    }

    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const videoUrl = URL.createObjectURL(videoFile);
    video.src = videoUrl;

    video.onloadeddata = async () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const duration = video.duration;

      if (!isFinite(duration) || duration < MIN_DURATION_S) {
        URL.revokeObjectURL(videoUrl);
        return reject(new Error(`Video is too short to analyze. It must be at least ${MIN_DURATION_S} second long.`));
      }

      // --- Optimized Frame Extraction Logic ---
      // Determine the segment of the video to analyze.
      const analysisDuration = Math.min(duration, TARGET_ANALYSIS_DURATION_S);
      // For longer videos, we select a segment from the middle to get a more representative sample.
      const startTime = duration > TARGET_ANALYSIS_DURATION_S 
        ? (duration - TARGET_ANALYSIS_DURATION_S) / 2 
        : 0;

      // Calculate the interval between frames to ensure they are spread evenly across the analysis segment.
      const step = analysisDuration / (frameCount + 1);

      for (let i = 1; i <= frameCount; i++) {
        const time = startTime + (step * i);
        if (time > duration) break; // Safety check

        try {
          const frame = await captureFrame(video, canvas, context, time);
          frames.push(frame);
        } catch (error) {
          console.warn(`Could not capture frame at ${time}s:`, error);
        }
      }
      
      URL.revokeObjectURL(videoUrl);
      
      if (frames.length === 0) {
        return reject(new Error('Failed to extract any frames. The video might be corrupted or in an unsupported format.'));
      }
      
      resolve(frames);
    };

    video.onerror = (e) => {
      URL.revokeObjectURL(videoUrl);
      let errorMsg = 'An error occurred while loading the video.';
      if (video.error) {
        switch (video.error.code) {
          case video.error.MEDIA_ERR_ABORTED:
            errorMsg = 'Video loading was aborted.';
            break;
          case video.error.MEDIA_ERR_NETWORK:
            errorMsg = 'A network error caused the video download to fail.';
            break;
          case video.error.MEDIA_ERR_DECODE:
            errorMsg = 'The video could not be decoded, possibly due to corruption or unsupported format.';
            break;
          case video.error.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMsg = 'The video format is not supported.';
            break;
        }
      }
      reject(new Error(errorMsg));
    };
  });
}


function captureFrame(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  time: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const seekHandler = () => {
      video.removeEventListener('seeked', seekHandler);
      video.removeEventListener('error', errorHandler);
      
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      if (base64) {
          resolve(base64);
      } else {
          reject(new Error('Failed to convert canvas to Base64.'));
      }
    };

    const errorHandler = (e: Event) => {
      video.removeEventListener('seeked', seekHandler);
      video.removeEventListener('error', errorHandler);
      reject(new Error(`Error seeking video to time: ${time}`));
    };
    
    video.addEventListener('seeked', seekHandler);
    video.addEventListener('error', errorHandler);
    
    video.currentTime = time;
  });
}