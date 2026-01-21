// import { useState, useEffect } from 'react';
// import { ref, listAll, getDownloadURL, uploadBytes, deleteObject } from 'firebase/storage';
// import { storage } from '../../lib/firebase';
// import { Button } from '../../components/ui/button';
// import { Input } from '../../components/ui/input';
// import { Card, CardContent } from '../../components/ui/card';
// import { toast } from 'sonner';
// import { Upload, Trash2, Copy } from 'lucide-react';

// export default function ManageImages() {
//   const [images, setImages] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [uploading, setUploading] = useState(false);

//   useEffect(() => {
//     fetchImages();
//   }, []);

//   const fetchImages = async () => {
//     try {
//       const imagesRef = ref(storage, 'tour-images');
//       const result = await listAll(imagesRef);
      
//       const imagePromises = result.items.map(async (imageRef) => {
//         const url = await getDownloadURL(imageRef);
//         return {
//           name: imageRef.name,
//           url: url,
//           ref: imageRef
//         };
//       });

//       const imagesList = await Promise.all(imagePromises);
//       setImages(imagesList);
//     } catch (error) {
//       console.error('Error fetching images:', error);
//       // If folder doesn't exist, that's okay
//       if (error.code !== 'storage/object-not-found') {
//         toast.error('Failed to load images');
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleUpload = async (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     // Check file type
//     if (!file.type.startsWith('image/')) {
//       toast.error('Please select an image file');
//       return;
//     }

//     // Check file size (max 5MB)
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error('Image must be less than 5MB');
//       return;
//     }

//     setUploading(true);
//     try {
//       const timestamp = Date.now();
//       const fileName = `${timestamp}-${file.name}`;
//       const imageRef = ref(storage, `tour-images/${fileName}`);
      
//       await uploadBytes(imageRef, file);
//       toast.success('Image uploaded successfully');
//       fetchImages();
//     } catch (error) {
//       console.error('Error uploading image:', error);
//       toast.error('Failed to upload image');
//     } finally {
//       setUploading(false);
//       e.target.value = '';
//     }
//   };

//   const handleDelete = async (image) => {
//     if (!confirm('Are you sure you want to delete this image?')) return;

//     try {
//       await deleteObject(image.ref);
//       toast.success('Image deleted successfully');
//       fetchImages();
//     } catch (error) {
//       console.error('Error deleting image:', error);
//       toast.error('Failed to delete image');
//     }
//   };

//   const handleCopyUrl = (url) => {
//     navigator.clipboard.writeText(url);
//     toast.success('Image URL copied to clipboard');
//   };

//   return (
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
//       <div className="mb-8">
//         <h1 className="text-4xl font-bold mb-4">Manage Images</h1>
//         <p className="text-gray-600">
//           Upload and manage tour images. Copy the URL to use in tour creation.
//         </p>
//       </div>

//       <Card className="mb-8">
//         <CardContent className="p-6">
//           <div className="flex items-center gap-4">
//             <Input
//               type="file"
//               accept="image/*"
//               onChange={handleUpload}
//               disabled={uploading}
//               className="flex-1"
//               id="image-upload"
//             />
//             <label htmlFor="image-upload">
//               <Button disabled={uploading} asChild>
//                 <span>
//                   <Upload className="w-4 h-4 mr-2" />
//                   {uploading ? 'Uploading...' : 'Upload Image'}
//                 </span>
//               </Button>
//             </label>
//           </div>
//           <p className="text-sm text-gray-500 mt-2">
//             Supported formats: JPG, PNG, GIF. Max size: 5MB
//           </p>
//         </CardContent>
//       </Card>

//       {loading ? (
//         <p>Loading images...</p>
//       ) : images.length > 0 ? (
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
//           {images.map((image) => (
//             <Card key={image.name} className="overflow-hidden">
//               <div 
//                 className="h-48 bg-cover bg-center"
//                 style={{ backgroundImage: `url(${image.url})` }}
//               />
//               <CardContent className="p-4">
//                 <p className="text-sm text-gray-600 mb-3 truncate">{image.name}</p>
//                 <div className="flex gap-2">
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => handleCopyUrl(image.url)}
//                     className="flex-1"
//                   >
//                     <Copy className="w-4 h-4 mr-1" />
//                     Copy URL
//                   </Button>
//                   <Button
//                     variant="destructive"
//                     size="sm"
//                     onClick={() => handleDelete(image)}
//                   >
//                     <Trash2 className="w-4 h-4" />
//                   </Button>
//                 </div>
//               </CardContent>
//             </Card>
//           ))}
//         </div>
//       ) : (
//         <Card>
//           <CardContent className="p-12 text-center">
//             <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
//             <p className="text-gray-500 text-lg mb-2">No images uploaded yet</p>
//             <p className="text-gray-400">Upload your first image to get started</p>
//           </CardContent>
//         </Card>
//       )}
//     </div>
//   );
// }

