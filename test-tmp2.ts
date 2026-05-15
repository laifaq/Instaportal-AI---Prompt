async function uploadBase64(base64) {
  const match = base64.match(/^data:([^;]+);base64,(.*)$/);
  const mimeType = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  
  const formData = new FormData();
  const blob = new Blob([buffer], { type: mimeType });
  formData.append('file', blob, `file.jpg`);
  
  const r = await fetch("https://tmpfiles.org/api/v1/upload", {
    method: "POST",
    body: formData
  });
  const data = await r.json();
  const url = data.data.url;
  const dlUrl = url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
  
  const r2 = await fetch(dlUrl);
  console.log("Download status:", r2.status, "Content-Type:", r2.headers.get('content-type'));
}
uploadBase64("data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=");
