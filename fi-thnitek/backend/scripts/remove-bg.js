const sharp = require('sharp');
const fs = require('fs');

async function removeBackground() {
  const input = 'C:\\Users\\debbi\\Desktop\\job-agent\\fi thnitk\\app\\fi-thnitek\\web\\public\\logo.png';
  const outWeb = 'c:\\Users\\debbi\\Desktop\\job-agent\\fi thnitk\\app\\fi-thnitek\\web\\public\\logo.png';
  const outMobile = 'c:\\Users\\debbi\\Desktop\\job-agent\\fi thnitk\\app\\fi-thnitek\\mobile\\assets\\logo.png';

  const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
  
  // Background color roughly [42, 43, 47]
  const targetR = 42;
  const targetG = 43;
  const targetB = 47;
  
  const threshold = 25; // Color distance threshold

  for (let i = 0; i < data.length; i += info.channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Calculate color distance
    const distance = Math.sqrt(
      Math.pow(r - targetR, 2) + 
      Math.pow(g - targetG, 2) + 
      Math.pow(b - targetB, 2)
    );

    if (distance < threshold) {
      // Very close to background -> fully transparent
      data[i + 3] = 0; 
    } else if (distance < threshold + 30) {
      // Transition zone for anti-aliasing (glows)
      const alpha = ((distance - threshold) / 30) * 255;
      data[i + 3] = Math.min(255, Math.max(0, alpha));
    }
  }

  const outBuffer = await sharp(data, {
    raw: {
      width: info.width,
      height: info.height,
      channels: info.channels
    }
  }).png().toBuffer();
  
  fs.writeFileSync(outWeb, outBuffer);
  fs.writeFileSync(outMobile, outBuffer);
  
  console.log("Background removed and saved successfully!");
}

removeBackground().catch(console.error);
