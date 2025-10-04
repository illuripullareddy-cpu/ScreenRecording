const { ipcRenderer } = require('electron');

const screenshotBtn = document.getElementById('screenshotBtn');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const statusDiv = document.getElementById('status');

let mediaRecorder;
let recordedChunks = [];

// --- Screenshot ---
screenshotBtn.addEventListener('click', async () => {
  const filePath = await ipcRenderer.invoke('take-screenshot');
  if (filePath) {
    alert(`Screenshot saved: ${filePath}`);
  } else {
    alert('Screenshot failed ❌');
  }
});

// --- Start Recording ---
startBtn.addEventListener('click', async () => {
  const sources = await ipcRenderer.invoke('get-sources');
  const screenSource = sources.find(source => source.name === 'Entire screen');

  if (!screenSource) {
    alert('No screen source found!');
    return;
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      mandatory: {
        chromeMediaSource: 'desktop',
        chromeMediaSourceId: screenSource.id,
      },
    },
  });

  mediaRecorder = new MediaRecorder(stream);
  mediaRecorder.ondataavailable = e => recordedChunks.push(e.data);

  mediaRecorder.onstop = async () => {
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const buffer = Buffer.from(await blob.arrayBuffer());
    const filePath = await ipcRenderer.invoke('save-recording', buffer);

    if (filePath) alert(`Recording saved: ${filePath}`);
    recordedChunks = [];
    statusDiv.textContent = 'Status: Idle';
    stopBtn.disabled = true;
    startBtn.disabled = false;
  };

  mediaRecorder.start();
  statusDiv.textContent = 'Status: Recording...';
  stopBtn.disabled = false;
  startBtn.disabled = true;
});

// --- Stop Recording ---
stopBtn.addEventListener('click', () => {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
    statusDiv.textContent = 'Status: Stopping...';
  }
});
