











  
  // const ImageUploadComponent = () => {
  //   const [imageUri, setImageUri] = useState(null);
  //   const [extractedText, setExtractedText] = useState('');
  
  //   const pickImage = async () => {
  //     let result = await ImagePicker.launchImageLibraryAsync({
  //       mediaTypes: ImagePicker.MediaTypeOptions.Images,
  //       allowsEditing: true,
  //       quality: 1,
  //     });
  
  //     if (!result.canceled && result.assets.length > 0) {
  //       const uri = result.assets[0].uri;
  //       setImageUri(uri);
  //       processImage(uri);
  //     } else {
  //       console.log("Image selection cancelled or failed.");
  //     }
  //   };
  
  //   const processImage = async (uri) => {
  //     try {
  //       // Resize the image before processing (ML Kit works better with smaller images)
  //       const resizedImage = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 500 } }], { base64: true });
  
  //       // Perform OCR using expo-ml-kit
  //       const result = await recognizeText(resizedImage.uri);
  
  //       if (result.text && result.text.length > 0) {
  //         setExtractedText(result.text);
  //         console.log("Extracted Text:", result.text);
  //       } else {
  //         Alert.alert("No text found in image.");
  //       }
  //     } catch (error) {
  //       console.error("OCR Error:", error);
  //     }
  //   };
  
  //   return (
  //     <View>
  //       <Button title="Pick an Image" onPress={pickImage} />
  //       {imageUri && <Image source={{ uri: imageUri }} style={{ width: 200, height: 200, marginTop: 10 }} />}
  //       {extractedText ? <Text style={{ marginTop: 10 }}>{extractedText}</Text> : null}
  //     </View>
  //   );
  // };
  
  

