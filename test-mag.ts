const apiKey = "DUMMY"; // We can't really do a real one but maybe it returns a 4xx instead of 500 if invalid?
fetch("http://localhost:3000/api/magnific/motion-control", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-magnific-api-key": apiKey
  },
  body: JSON.stringify({
    image_url: "https://o.uguu.se/tYjozYWR.jpg",
    video_url: "https://o.uguu.se/tYjozYWR.jpg",
    character_orientation: "video",
    cfg_scale: 0.5
  })
}).then(async r => console.log(r.status, await r.text()));
