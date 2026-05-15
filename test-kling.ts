fetch("https://api.magnific.com/v1/ai/video/kling-v2-6-motion-control-std", {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-magnific-api-key": "fake-key" },
  body: JSON.stringify({})
}).then(async r => console.log(r.status, await r.text()));
