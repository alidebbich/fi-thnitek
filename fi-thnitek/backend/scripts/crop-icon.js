const sharp = require('sharp');
const fs = require('fs');

async function extractIcon() {
  const input = 'C:\\Users\\debbi\\.gemini\\antigravity-ide\\brain\\49a7edf1-72eb-46f7-a093-8a50aff7f8b0\\media__1780234335261.png';
  const outWeb = 'c:\\Users\\debbi\\Desktop\\job-agent\\fi thnitk\\app\\fi-thnitek\\web\\public\\icon.png';
  const outMobile = 'c:\\Users\\debbi\\Desktop\\job-agent\\fi thnitk\\app\\fi-thnitek\\mobile\\assets\\icon.png';

  // Crop the car symbol from the horizontal logo instead to be safe, 
  // since I know exactly where it is based on the previous crop.
  // Previous horizontal logo was: left: 200, top: 70, width: 260, height: 110
  // The car symbol in it is on the left. So let's take: left: 200, top: 60, width: 90, height: 120
  
  const { data, info } = await sharp(input)
    .extract({ left: 205, top: 70, width: 75, height: 110 })
    .raw()
    .toBuffer({ resolveWithObject: true });
    
  // Remove background color roughly [42, 43, 47]
  const targetR = 42; const targetG = 43; const targetB = 47;
  const threshold = 30;

  for (let i = 0; i < data.length; i += info.channels) {
    const r = data[i]; const g = data[i+1]; const b = data[i+2];
    const distance = Math.sqrt(Math.pow(r - targetR, 2) + Math.pow(g - targetG, 2) + Math.pow(b - targetB, 2));
    if (distance < threshold) {
      data[i + 3] = 0; 
    } else if (distance < threshold + 30) {
      const alpha = ((distance - threshold) / 30) * 255;
      data[i + 3] = Math.min(255, Math.max(0, alpha));
    }
  }

  const outBuffer = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: info.channels }
  }).png().toBuffer();
  
  fs.writeFileSync(outWeb, outBuffer);
  fs.writeFileSync(outMobile, outBuffer);
  console.log("Icon extracted and background removed successfully!");
}

extractIcon().catch(console.error);
