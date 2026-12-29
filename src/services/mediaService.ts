import {ref, uploadBytes, getDownloadURL} from 'firebase/storage';
import {storage} from '../firebase';

export async function uploadTimeLineMedia(file: File): Promise<string> {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath=`timeline/${Date.now()}-${safeName}`;
    const storageRef = ref(storage, filePath);

    await uploadBytes(storageRef, file,{
        contentType: file.type || 'image/jpeg',
    });

    return getDownloadURL(storageRef);
}