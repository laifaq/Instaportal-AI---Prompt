async function uploadBase64(base64) {
  const match = base64.match(/^data:([^;]+);base64,(.*)$/);
  if (!match) throw new Error("Invalid");
  
  const mimeType = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  
  let ext = 'bin';
  if (mimeType.includes('jpeg')) ext = 'jpg';
  else if (mimeType.includes('png')) ext = 'png';
  else if (mimeType.includes('mp4')) ext = 'mp4';
  
  const formData = new FormData();
  const blob = new Blob([buffer], { type: mimeType });
  formData.append('file', blob, `file.${ext}`);
  
  const r = await fetch("https://tmpfiles.org/api/v1/upload", {
    method: "POST",
    body: formData
  });
  console.log(r.status, await r.text());
}

uploadBase64("data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=");
