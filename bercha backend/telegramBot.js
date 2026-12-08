const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
require('dotenv').config();

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// Web App URL - Production domain
const WEB_APP_URL = 'https://bercha.msaqa.com';
// Internal calls go directly to the local Express server to avoid
// unnecessary TLS/nginx hops that occasionally cause `secureConnect` timeouts.
const API_BASE_URL = process.env.INTERNAL_API_URL || `http://127.0.0.1:${process.env.PORT || 5000}/api`;

// /start command - Main entry point with smart user detection
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const userName = msg.from.first_name || 'Khat Lover';
  const telegramId = msg.from.id.toString();

  try {
    console.log(`🤖 Start command from user: ${userName} (ID: ${telegramId})`);

    // Check if user already exists in our database
    const userExists = await checkUserExists(telegramId);

    if (userExists) {
      // Existing user - welcome back without asking for contact
      console.log(`✅ Existing user detected: ${userName}`);
      bot.sendMessage(chatId, `🌿 Welcome back, *${userName}*!\n\nGreat to see you again! Fresh premium ጫት (Khat) is waiting for you. Start ordering now!`, {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: '🌿 Order Fresh Khat', web_app: { url: WEB_APP_URL } }]
          ]
        }
      });
    } else {
      // New user - request phone contact for registration
      console.log(`🆕 New user detected: ${userName}`);
      bot.sendMessage(chatId, `🌿 Welcome to *Bercha* - Premium ጫት Delivery, ${userName}!\n\nTo get started and ensure smooth delivery of fresh Khat, please share your phone number. This is secure and only used for order confirmations and delivery.`, {
        parse_mode: 'Markdown',
        reply_markup: {
          keyboard: [
            [{
              text: '📱 Share My Phone Number',
              request_contact: true
            }]
          ],
          resize_keyboard: true,
          one_time_keyboard: true
        }
      });
    }
  } catch (error) {
    console.error('❌ Error in start command:', error);
    // Fallback to registration flow if there's an error
    bot.sendMessage(chatId, `🌿 Welcome to *Bercha* - ጫት Delivery, ${userName}!\n\nTo get started, please share your phone number:`, {
      parse_mode: 'Markdown',
      reply_markup: {
        keyboard: [
          [{
            text: '📱 Share My Phone Number',
            request_contact: true
          }]
        ],
        resize_keyboard: true,
        one_time_keyboard: true
      }
    });
  }
});

// Handle contact sharing (phone number)
bot.on('contact', async (msg) => {
  const chatId = msg.chat.id;
  const contact = msg.contact;
  const userName = msg.from.first_name || '';
  const lastName = msg.from.last_name || '';
  const fullName = `${userName} ${lastName}`.trim();
  const telegramId = msg.from.id.toString();
  const telegramUsername = msg.from.username || '';

  if (contact.user_id === msg.from.id) {
    // User shared their own contact
    try {
      const response = await axios.post(`${API_BASE_URL}/users/register`, {
        phone: contact.phone_number,
        name: fullName,
        telegramId: telegramId,
        telegramUsername: telegramUsername
      });

      bot.sendMessage(chatId, `✅ *Registration Successful!*\n\nThank you ${userName}! Your account has been created.\n\n🌿 You can now order fresh premium ጫት (Khat):`, {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: '🌿 Order Fresh Khat Now', web_app: { url: WEB_APP_URL } }]
          ]
        }
      });

    } catch (error) {
      console.error('Registration error:', error);
      bot.sendMessage(chatId, `❌ Registration failed. Please try again later or contact support.\n\nError: ${error.message}`, {
        reply_markup: {
          inline_keyboard: [
            [{ text: '🔄 Try Again', callback_data: 'register' }],
            [{ text: '🌿 Open Bercha Anyway', web_app: { url: WEB_APP_URL } }]
          ]
        }
      });
    }
  } else {
    // User shared someone else's contact
    bot.sendMessage(chatId, '❌ Please share your own phone number, not someone else\'s.', {
      reply_markup: {
        keyboard: [
          [{
            text: '📱 Share My Phone Number',
            request_contact: true
          }]
        ],
        resize_keyboard: true,
        one_time_keyboard: true
      }
    });
  }
});

// Helper function to check if user exists
async function checkUserExists(telegramId) {
  try {
    console.log(`🔍 Checking if user exists with Telegram ID: ${telegramId}`);
    console.log(`📡 Making request to: ${API_BASE_URL}/users/telegram/${telegramId}`);

    const response = await axios.get(`${API_BASE_URL}/users/telegram/${telegramId}`);
    console.log(`✅ User found! Status: ${response.status}`);
    return true;
  } catch (error) {
    console.log(`❌ User not found or error occurred:`);
    console.log(`   - Status: ${error.response?.status}`);
    console.log(`   - Message: ${error.response?.data?.message || error.message}`);
    console.log(`   - URL: ${API_BASE_URL}/users/telegram/${telegramId}`);
    return false;
  }
}

// Handle button callbacks
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  if (data === 'register') {
    bot.sendMessage(chatId, `📱 *Phone Number Required*\n\nTo complete your registration and enable order delivery, please share your phone number:`, {
      parse_mode: 'Markdown',
      reply_markup: {
        keyboard: [
          [{
            text: '📱 Share My Phone Number',
            request_contact: true
          }]
        ],
        resize_keyboard: true,
        one_time_keyboard: true
      }
    });

  } else if (data === 'menu') {
    bot.sendMessage(chatId, `🌿 *Premium Khat Selection*\n\nBrowse our fresh ጫት varieties with images, prices, and quality grades in the app!`, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🌿 Browse Khat Menu', web_app: { url: WEB_APP_URL } }]
        ]
      }
    });

  } else if (data === 'orders') {
    bot.sendMessage(chatId, `📦 *Your Khat Orders*\n\nView your order history, track deliveries, and reorder your favorite ጫት varieties!`, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🌿 View My Orders', web_app: { url: WEB_APP_URL } }]
        ]
      }
    });

  } else if (data === 'help') {
    bot.sendMessage(chatId, `ℹ️ *Bercha Help*\n\n🤖 *Bot Commands:*\n/start - Main menu\n/webapp - Open web app\n/help - Show this help\n\n🌿 *Features:*\n• Browse premium ጫት varieties\n• Easy cart management\n• Secure payment with screenshot\n• Fast delivery tracking\n• Fresh quality guaranteed\n\n💡 *Tip:* Use the web app for the best experience!`, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🌿 Open Bercha App', web_app: { url: WEB_APP_URL } }]
        ]
      }
    });

  } else if (data === 'about') {
    bot.sendMessage(chatId, `🌿 *About Bercha*\n\nEthiopia's Premium ጫት (Khat) Delivery Service!\n\n✨ *Why choose Bercha?*\n• Fresh, premium quality Khat\n• Fast delivery across Ethiopia\n• Easy ordering via web app\n• Secure payment with screenshot\n• Track your order in real-time\n\n📱 *Get Started:*\nTap the button below to order fresh ጫት!`, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🌿 Order Fresh Khat', web_app: { url: WEB_APP_URL } }]
        ]
      }
    });
  }

  bot.answerCallbackQuery(query.id);
});

// /webapp command - Direct link to web app
bot.onText(/\/webapp/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, '🌿 *Open Bercha - ጫት Delivery*\n\nTap the button below to order fresh premium Khat:', {
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [{ text: '🌿 Order Khat Now', web_app: { url: WEB_APP_URL } }]
      ]
    }
  });
});

// /help command
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, `ℹ️ *Bercha Bot Help*\n\n🤖 *Available Commands:*\n/start - Main menu and registration\n/webapp - Open web app\n/help - Show this help\n\n🌿 *Main Features:*\n• 🌿 Browse premium ጫት varieties\n• 🛒 Easy cart management\n• 📸 Screenshot payment\n• 📦 Order tracking\n• 🚚 Fast delivery\n\n💡 *Best Experience:*\nUse the web app for full functionality with beautiful interface, images, and smooth ordering!`, {
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [{ text: '🌿 Open Bercha App', web_app: { url: WEB_APP_URL } }],
        [{ text: '📱 Share Contact (if not done)', callback_data: 'register' }]
      ]
    }
  });
});

// /debug command - For testing user lookup
bot.onText(/\/debug/, async (msg) => {
  const chatId = msg.chat.id;
  const telegramId = msg.from.id.toString();
  const userName = msg.from.first_name || 'User';

  bot.sendMessage(chatId, `🔧 *Debug Info*\n\nTelegram ID: \`${telegramId}\`\nAPI URL: \`${API_BASE_URL}\`\nChecking user existence...`, {
    parse_mode: 'Markdown'
  });

  const userExists = await checkUserExists(telegramId);

  bot.sendMessage(chatId, `📋 *Debug Results*\n\nUser exists: ${userExists ? '✅ Yes' : '❌ No'}\nTelegram ID: \`${telegramId}\`\n\nCheck bot logs for detailed information.`, {
    parse_mode: 'Markdown'
  });
});

// Handle all other messages - redirect to web app
bot.on('message', (msg) => {
  const chatId = msg.chat.id;

  // Skip if it's a command or contact we already handled
  if (msg.text && msg.text.startsWith('/')) return;
  if (msg.contact) return;

  bot.sendMessage(chatId, `🌿 *Order Fresh ጫት (Khat) Now!*\n\nFor browsing our premium Khat selection, ordering, and account management, use our web app:`, {
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [{ text: '🌿 Open Bercha - ጫት Delivery', web_app: { url: WEB_APP_URL } }]
      ]
    }
  });
});

console.log('🤖 Bercha Telegram Bot is running...');

module.exports = bot;