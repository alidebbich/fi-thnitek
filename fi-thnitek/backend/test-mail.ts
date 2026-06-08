import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

async function testMail() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  
  if (!user || !pass) {
    console.error('Missing EMAIL_USER or EMAIL_PASS');
    return;
  }

  // Remove spaces from the password just in case
  const cleanPass = pass.replace(/\s+/g, '');

  console.log(`Testing email login for: ${user}`);
  console.log(`Password (with spaces?): "${pass}"`);
  console.log(`Clean Password: "${cleanPass}"`);

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: user,
      pass: pass, // Test with original password first
    },
  });

  try {
    await transporter.verify();
    console.log('✅ Success! SMTP connected successfully with original password.');
  } catch (error: any) {
    console.error('❌ Failed with original password:', error.message);
    
    console.log('Trying with cleaned password...');
    const transporterClean = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: user,
        pass: cleanPass,
      },
    });
    
    try {
      await transporterClean.verify();
      console.log('✅ Success! SMTP connected successfully with cleaned password.');
    } catch (e: any) {
      console.error('❌ Failed with cleaned password too:', e.message);
    }
  }
}

testMail();
