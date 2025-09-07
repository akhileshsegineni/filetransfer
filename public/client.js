const socket = io();
let selectedFile = null;

// Handle file input
document.getElementById("fileInput").addEventListener("change", (event) => {
  selectedFile = event.target.files[0];
  if (selectedFile) {
    document.getElementById("dropZone").innerHTML =
      `<p>Selected: <strong>${selectedFile.name}</strong> (${(selectedFile.size / 1024).toFixed(2)} KB)</p>`;
  }
});

// Send file in packets
document.querySelector(".btn-send").addEventListener("click", () => {
  if (!selectedFile) {
    alert("Please select a file first!");
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const arrayBuffer = e.target.result;
    const uint8Array = new Uint8Array(arrayBuffer);

    const packetSize = 1024; // 1 KB
    for (let i = 0; i < uint8Array.length; i += packetSize) {
      const chunk = uint8Array.slice(i, i + packetSize);
      socket.emit("send-file", {
        fileName: selectedFile.name,
        packet: Array.from(chunk),
        index: i / packetSize,
        total: Math.ceil(uint8Array.length / packetSize),
      });
    }

    alert("File sent!");
  };
  reader.readAsArrayBuffer(selectedFile);
});

// Receive file
let receivedPackets = {};
document.querySelector(".btn-receive").addEventListener("click", () => {
  alert("Waiting for incoming file...");
});

socket.on("receive-file", (data) => {
  if (!receivedPackets[data.fileName]) {
    receivedPackets[data.fileName] = {
      total: data.total,
      chunks: [],
    };
  }

  receivedPackets[data.fileName].chunks[data.index] = data.packet;

  // Check if complete
  const fileData = receivedPackets[data.fileName];
  if (fileData.chunks.filter(Boolean).length === fileData.total) {
    const flatArray = fileData.chunks.flat();
    const uint8Array = new Uint8Array(flatArray);
    const blob = new Blob([uint8Array]);
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = data.fileName;
    a.textContent = `⬇️ Download ${data.fileName}`;
    document.body.appendChild(a);

    alert("File received completely!");
  }
});
