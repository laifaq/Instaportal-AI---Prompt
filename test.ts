fetch("http://localhost:3000/api/does-not-exist", { method: "POST" }).then(async r => console.log(r.status, await r.text()))
