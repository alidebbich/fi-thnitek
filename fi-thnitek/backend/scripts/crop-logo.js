const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function processLogo() {
  const input = 'C:\\Users\\debbi\\.gemini\\antigravity-ide\\brain\\49a7edf1-72eb-46f7-a093-8a50aff7f8b0\\media__1780234335261.png';
  const outWeb = 'c:\\Users\\debbi\\Desktop\\job-agent\\fi thnitk\\app\\fi-thnitek\\web\\public\\logo.png';
  const outMobile = 'c:\\Users\\debbi\\Desktop\\job-agent\\fi thnitk\\app\\fi-thnitek\\mobile\\assets\\logo.png';

  // Extract the horizontal logo region approximately
  // Width: 476, Height: 282
  // Let's take the right side where "Fi Thnitek" is.
  // Left: 200, Top: 70, Width: 260, Height: 100
  
  await sharp(input)
    .extract({ left: 200, top: 70, width: 260, height: 110 })
    .toFile(outWeb);
    
  fs.copyFileSync(outWeb, outMobile);
  console.log("Extracted logo successfully!");
}

processLogo().catch(console.error);
