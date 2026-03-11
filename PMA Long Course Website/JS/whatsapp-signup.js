// WhatsApp opt-in and broadcast system
async function saveWhatsAppNumber(userId, phoneNumber) {
    await db.collection('whatsapp').doc(userId).set({
        phone: phoneNumber,
        optIn: true,
        date: new Date().toISOString()
    });
    
    // Send welcome message via WhatsApp (use free WhatsApp API)
    // For now, just save and we'll manually message first 100 users
}

// Daily reminder system
async function sendDailyReminders() {
    const users = await db.collection('users')
        .where('whatsappOptin', '==', true)
        .get();
    
    const messages = [
        "🔥 Daily Challenge: Answer 5 GK questions and earn 50 XP!",
        "📝 Today's tip: Focus on Pakistan Studies - it's 30% of the test!",
        "🎯 Your streak: {{streak}} days! Keep it up!",
        "🏆 Join today's competition at 8 PM!"
    ];
    
    // Use WhatsApp Business API or manual broadcast for first 100
}