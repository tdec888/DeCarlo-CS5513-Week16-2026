import type { Photo } from '@capacitor/camera'; // Import the TypeScript type for a camera photo.
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'; // Import the camera API and its capture options.
import { Capacitor } from '@capacitor/core'; // Import Capacitor utilities for handling native file paths.
import { Filesystem, Directory } from '@capacitor/filesystem'; // Import methods for reading and writing image files.
import { Preferences } from '@capacitor/preferences'; // Import persistent key-value storage for photo metadata.
import { isPlatform } from '@ionic/react'; // Import a helper that detects whether the app runs natively or on the web.
import { useState, useEffect } from 'react'; // Import React hooks for managing state and running setup work.

export function usePhotoGallery(): { // Define a custom hook and the shape of the object it returns.
  
  
  addNewToGallery: () => Promise<void>; // Declare the async method that captures and saves a photo.
  
  deletePhoto: (photo: UserPhoto) => Promise<void>;
  
  photos: UserPhoto[]; // Declare the array of photo records returned by the hook.
} { // Begin the custom hook's implementation.
  const [photos, setPhotos] = useState<UserPhoto[]>([]); // Store the gallery photos in state, initially as an empty list.
  
  const PHOTO_STORAGE = 'photos'; // Set the Preferences key where the photo list is stored.

  useEffect(() => { // Run this setup effect after the component first renders.
    const loadSaved = async () => { // Define an async function that restores saved photos.
      const { value: photoList } = await Preferences.get({ key: PHOTO_STORAGE }); // Retrieve the saved photo-list JSON from Preferences.
      const photosInPreferences = (photoList ? JSON.parse(photoList) : []) as UserPhoto[]; // Parse the saved list, or use an empty array if no list exists.

      // On the web, recreate displayable data URLs from the saved image files.
      if (!isPlatform('hybrid')) { // Check whether the app is not running on a native iOS or Android platform.
        for (const photo of photosInPreferences) { // Process each saved photo in the list.
          const file = await Filesystem.readFile({ // Read the saved image contents from the app's filesystem.
            path: photo.filepath, // Use this photo's stored file path.
            directory: Directory.Data, // Look for the file in the app's data directory.
          }); // Finish reading the image file.
          photo.webviewPath = `data:image/jpeg;base64,${file.data}`; // Create a data URL that can display the image in the web view.
        } // Finish restoring the display URL for each saved photo.
      } // Finish the web-only restoration branch.

    

        
      setPhotos(photosInPreferences); // Put all restored photo records into React state.
    }; // Finish defining the saved-photo loader.

    loadSaved(); // Start restoring the saved photos.
  }, []); // Run this effect only once, when the component mounts.

  const addNewToGallery = async () => { // Define the method that captures and adds a new photo.
    // Take a photo using the device camera.
    const capturedPhoto = await Camera.getPhoto({ // Open the camera and wait for a photo to be captured.
      resultType: CameraResultType.Uri, // Request a URI-based result for the captured image.
      source: CameraSource.Camera, // Use the camera as the image source.
      quality: 100, // Request the highest image quality.
    }); // Finish the camera request and store its result.

    const fileName = new Date().getTime() + '.jpeg'; // Create a timestamp-based filename for the image.
    // Save the image and get the metadata needed to add it to the gallery.
    const savedImageFile = await savePicture(capturedPhoto, fileName); // Persist the photo and return its path information.

    const newPhotos = [savedImageFile, ...photos]; // Create a new list with the latest photo at the front.
    setPhotos(newPhotos); // Update the gallery state so the new photo appears in the UI.

    Preferences.set({ key: PHOTO_STORAGE, value: JSON.stringify(newPhotos) }); // Serialize and save the updated photo list in Preferences.
  }; // Finish defining the capture-and-add method.

  const savePicture = async (photo: Photo, fileName: string): Promise<UserPhoto> => { // Define a helper that saves image data and returns a photo record.
    let base64Data: string | Blob; // Declare a variable for the image data in a format accepted by the filesystem API.
    // Native platforms provide a local file path; web uses the photo's web URI.
    if (isPlatform('hybrid')) { // Check whether the app is running on iOS or Android.
      const file = await Filesystem.readFile({ // Read the captured image from its native file path.
        path: photo.path!, // Use the path returned by the camera; ! asserts that it is defined.
      }); // Finish reading the native image file.
      base64Data = file.data; // Use the native file's data as the content to save.
    } else { // Handle the web platform, where the image is available through its web URI.
      base64Data = await base64FromPath(photo.webPath!); // Fetch and convert the web URI to data that can be saved.
    } // Finish selecting the platform-specific image data.

    const savedFile = await Filesystem.writeFile({ // Write the image data to persistent app storage.
      path: fileName, // Save the image using the generated filename.
      data: base64Data, // Provide the image contents to write.
      directory: Directory.Data, // Store the image in the app's data directory.
    }); // Finish writing the image and receive its filesystem metadata.

    if (isPlatform('hybrid')) { // Check again to return the correct path format for native platforms.
      // Return the native file URI and a web-view-compatible version of that URI.
      return { // Build the photo record for a native device.
        filepath: savedFile.uri, // Store the actual URI of the saved native file.
        webviewPath: Capacitor.convertFileSrc(savedFile.uri), // Convert the native URI so the web view can display it.
      }; // Finish returning the native photo record.
    } else { // Handle the web platform's file and display paths.
      // Return the filename and camera URI used by the web version.
      return { // Build the photo record for the web app.
        filepath: fileName, // Store the filename used in the app's data directory.
        webviewPath: photo.webPath, // Keep the camera-provided URI for displaying the image.
      }; // Finish returning the web photo record.
    } // Finish selecting the platform-specific photo record.
  }; // Finish defining the image-saving helper.

  const base64FromPath = async (path: string): Promise<string> => { // Define a helper that converts an image URI into a base64 data URL.
    const response = await fetch(path); // Request the image data from the supplied URI.
    const blob = await response.blob(); // Convert the response body into a Blob.
    return new Promise((resolve, reject) => { // Return a Promise around the FileReader's event-based API.
      const reader = new FileReader(); // Create a reader that can convert the Blob to a data URL.
      reader.onerror = reject; // Reject the Promise if FileReader reports an error.
      reader.onload = () => { // Define what to do when FileReader finishes.
        if (typeof reader.result === 'string') { // Check that FileReader returned a string result.
          resolve(reader.result); // Resolve with the base64 data URL when the result is a string.
        } else { // Handle an unexpected non-string result.
          reject('method did not return a string'); // Reject because the result is not a usable data URL.
        } // Finish checking the result type.
      }; // Finish assigning the reader's completion handler.
      reader.readAsDataURL(blob); // Begin converting the Blob into a base64 data URL.
    }); // Finish constructing and returning the conversion Promise.
  }; // Finish defining the URI-to-base64 helper.

  
  // CHANGE: Add `deletePhoto()` method
    const deletePhoto = async (photo: UserPhoto) => {
    // Remove this photo from the Photos reference data array
    const newPhotos = photos.filter((p) => p.filepath !== photo.filepath);

    // Update photos array cache by overwriting the existing photo array
    Preferences.set({ key: PHOTO_STORAGE, value: JSON.stringify(newPhotos) });

    // Delete photo file from filesystem
    const filename = photo.filepath.slice(photo.filepath.lastIndexOf('/') + 1);
    await Filesystem.deleteFile({
      path: filename,
      directory: Directory.Data,
    });

    setPhotos(newPhotos);
  };


  return { // Return the hook's state and action to the component that calls it.
    addNewToGallery, // Expose the photo-capture function.
    deletePhoto,
    photos, // Expose the current photo list.
  }; // Finish the returned object.
} // Finish the custom hook.

export interface UserPhoto { // Define the structure used to represent a gallery photo.
  filepath: string; // Store the photo's path or filename for filesystem access.
  webviewPath?: string; // Optionally store a URI or data URL used to render the photo.
} // Finish the UserPhoto interface.