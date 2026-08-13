const cron = require('node-cron');
const User = require('../models/User');
const { sendAbandonedCartEmail } = require('../utils/emailService');

const startCronJobs = () => {
  // Run every hour
  cron.schedule('0 * * * *', async () => {
    try {
      console.log('Running abandoned cart cron job...');
      
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

      // Find users who updated their cart between 24 and 48 hours ago
      // and still have items in their savedCart
      const usersWithAbandonedCarts = await User.find({
        'savedCart.0': { $exists: true }, // cart is not empty
        cartUpdatedAt: {
          $lte: twentyFourHoursAgo,
          $gte: fortyEightHoursAgo,
        }
      });

      for (const user of usersWithAbandonedCarts) {
        // Send email
        await sendAbandonedCartEmail(user.email, user.displayName).catch(e => console.error(e));
        
        // Update cartUpdatedAt so we don't spam them every hour
        user.cartUpdatedAt = new Date('2000-01-01'); // Push far back so it doesn't trigger again unless they add something
        await user.save();
      }

      console.log(`Processed ${usersWithAbandonedCarts.length} abandoned carts.`);
    } catch (error) {
      console.error('Error in abandoned cart cron:', error);
    }
  });
};

module.exports = startCronJobs;
