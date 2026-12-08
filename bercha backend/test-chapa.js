// Test script for Chapa integration
// Run this after setting up your environment variables

require('dotenv').config();
const chapaService = require('./service/chapaService');

async function testChapaIntegration() {
  console.log('🧪 Testing Chapa Integration...\n');

  // Check environment variables
  console.log('📋 Environment Check:');
  console.log(`CHAPA_SECRET_KEY: ${process.env.CHAPA_SECRET_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`CHAPA_PUBLIC_KEY: ${process.env.CHAPA_PUBLIC_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`BASE_URL: ${process.env.BASE_URL || 'http://localhost:5000'}`);
  console.log();

  if (!process.env.CHAPA_SECRET_KEY || !process.env.CHAPA_PUBLIC_KEY) {
    console.log('❌ Please set CHAPA_SECRET_KEY and CHAPA_PUBLIC_KEY in your .env file');
    return;
  }

  try {
    // Test transaction reference generation
    console.log('🔗 Testing Transaction Reference Generation:');
    const txRef = chapaService.generateTxRef();
    console.log(`Generated TX Ref: ${txRef}`);
    console.log();

    // Test payment initialization
    console.log('💳 Testing Payment Initialization:');
    const testPaymentData = {
      amount: 100,
      currency: 'ETB',
      email: 'test@mesaqa.com',
      first_name: 'Test',
      last_name: 'Customer',
      phone_number: '+251911123456',
      tx_ref: txRef,
      callback_url: `${process.env.BASE_URL || 'http://localhost:5000'}/api/orders/chapa/callback`,
      return_url: `${process.env.BASE_URL || 'http://localhost:5000'}/api/orders/chapa/return`,
      description: 'Test payment for Mesaqa integration',
      meta: {
        test: 'true',
        order_id: 'test_order_123'
      }
    };

    const paymentResponse = await chapaService.initializePayment(testPaymentData);
    console.log('✅ Payment initialization successful!');
    console.log(`Checkout URL: ${paymentResponse.data.checkout_url}`);
    console.log(`Transaction ID: ${paymentResponse.data.tx_ref}`);
    console.log();

    // Test HTML checkout URL generation
    console.log('🌐 Testing HTML Checkout URL:');
    const htmlCheckoutURL = chapaService.createHTMLCheckoutURL(testPaymentData);
    console.log(`HTML Checkout URL: ${htmlCheckoutURL}`);
    console.log();

    // Test amount formatting
    console.log('💰 Testing Amount Formatting:');
    console.log(`formatAmount(0.5): ${chapaService.formatAmount(0.5)} ETB`);
    console.log(`formatAmount(150.75): ${chapaService.formatAmount(150.75)} ETB`);
    console.log();

    console.log('🎉 All tests passed! Chapa integration is working correctly.');
    console.log('\n📝 Next steps:');
    console.log('1. Set up webhook URL in your Chapa dashboard');
    console.log('2. Test with actual payment using the checkout URL above');
    console.log('3. Verify webhook callbacks are received');
    console.log('4. Test payment verification endpoint');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.message.includes('401')) {
      console.log('\n💡 Hint: Check if your CHAPA_SECRET_KEY is correct');
    } else if (error.message.includes('network') || error.message.includes('ENOTFOUND')) {
      console.log('\n💡 Hint: Check your internet connection');
    }
  }
}

// Run the test
testChapaIntegration();
