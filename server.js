const express = require('express');
const app = express();
const port = 3000;

app.use(express.static('public'));
app.use(express.json());

// Chat Endpoint
app.post('/api/chat', (req, res) => {
    const userMessage = req.body.message.toLowerCase();
    let botResponse = "I'm sorry, I didn't verify that. Can you ask about our menu, hours, or location?";

    if (userMessage.includes('menu')) {
        botResponse = "We offer a variety of Indian specialties including Hyderabadi Chicken Biryani, Butter Chicken, and more! Check out our menu section.";
    } else if (userMessage.includes('hours') || userMessage.includes('time')) {
        botResponse = "We are open from 11:00 AM to 10:00 PM every day.";
    } else if (userMessage.includes('location') || userMessage.includes('address')) {
        botResponse = "We are located at 123 Spice Street, Flavor Town.";
    } else if (userMessage.includes('hello') || userMessage.includes('hi')) {
        botResponse = "Namaste! How can I help you today?";
    } else if (userMessage.includes('biryani')) {
        botResponse = "Our biryanis are legendary! Try the Hyderabadi Chicken Biryani or the Mutton Biryani.";
    }

    res.json({ response: botResponse });
});

// Order Endpoint
app.post('/api/order', (req, res) => {
    const { items, total, customer, paymentMethod } = req.body;
    
    console.log('Received Order:', { items, total, customer, paymentMethod });

    // Mock Payment Processing Delay
    setTimeout(() => {
        // Generate Mock Order ID
        const orderId = 'ORD-' + Math.floor(Math.random() * 100000);
        
        res.json({ 
            success: true, 
            message: 'Order processed successfully',
            orderId: orderId
        });
    }, 2000);
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
