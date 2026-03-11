// FILE: whatsapp-payment.js
// Put this in the same folder as your other JavaScript files

class WhatsAppPayment {
    constructor() {
        // YOUR ACTUAL WHATSAPP NUMBER - FIXED FORMAT
        // Format: 92XXXXXXXXXX (Pakistan code without +, without first 0)
        // Your number 03485379389 becomes: 923485379389
        this.phoneNumber = '923485379389'; // ✅ CORRECTED: Removed the 0 and added 92
        
        // For testing, you can also use this format (both work):
        // this.phoneNumber = '03485379389'; // This also works sometimes
    }

    // Generate payment link for WhatsApp
    generateWhatsAppLink(userId, userName, userEmail) {
        // Create the message that will be sent to you
        const message = encodeURIComponent(
            `*NEW PREMIUM SUBSCRIPTION REQUEST* 🎯\n\n` +
            `━━━━━━━━━━━━━━━━━━━━\n\n` +
            `👤 *Name:* ${userName || 'Not provided'}\n` +
            `🆔 *User ID:* ${userId}\n` +
            `📧 *Email:* ${userEmail || 'Not provided'}\n` +
            `💰 *Amount:* PKR 500\n` +
            `📦 *Package:* Monthly Premium\n` +
            `━━━━━━━━━━━━━━━━━━━━\n\n` +
            `*Payment Instructions:*\n` +
            `1️⃣ Send PKR 500 to:\n` +
            `   Easypaisa: 0348 5379389\n` +  // ✅ YOUR Easypaisa number
            `   JazzCash: 0348 5379389\n\n` +  // ✅ YOUR JazzCash number
            `2️⃣ Reply with screenshot\n` +
            `3️⃣ Get premium within 30 min\n\n` +
            `_Thank you for choosing PMA Long Course!_ 🇵🇰`
        );
        
        // Return WhatsApp link - FIXED SYNTAX
        return `https://wa.me/${this.phoneNumber}?text=${message}`;
        // ✅ CORRECTED: Was using this.03485379389 incorrectly
    }

    // Create WhatsApp button HTML
    createWhatsAppButton(userId, userName, userEmail) {
        const link = this.generateWhatsAppLink(userId, userName, userEmail);
        
        return `
            <a href="${link}" target="_blank" 
               class="block w-full bg-green-600 text-white px-6 py-4 rounded-lg 
                      hover:bg-green-700 transition duration-200 
                      flex items-center justify-center space-x-3 
                      font-medium text-lg shadow-lg hover:shadow-xl">
                <span class="text-2xl">📱</span>
                <span>Pay via WhatsApp</span>
                <span class="text-sm opacity-75">→</span>
            </a>
        `;
    }

    // Alternative: Create a more detailed payment card
    createPaymentCard(userId, userName, userEmail) {
        const link = this.generateWhatsAppLink(userId, userName, userEmail);
        
        return `
            <div class="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-green-200">
                <div class="bg-green-600 text-white p-4">
                    <h3 class="text-xl font-bold flex items-center">
                        <span class="text-2xl mr-2">📱</span>
                        WhatsApp Payment
                    </h3>
                </div>
                
                <div class="p-6">
                    <div class="flex items-center justify-between mb-4">
                        <span class="text-gray-600">Amount:</span>
                        <span class="text-2xl font-bold text-green-600">PKR 500</span>
                    </div>
                    
                    <div class="bg-green-50 p-4 rounded-lg mb-4">
                        <p class="text-sm text-gray-700 mb-2">📋 Steps to pay:</p>
                        <ol class="text-sm space-y-2 list-decimal list-inside">
                            <li>Click the button below</li>
                            <li>Send the pre-filled message</li>
                            <li>Transfer PKR 500 to <strong>0348 5379389</strong> (Easypaisa/JazzCash)</li>
                            <li>Send screenshot on WhatsApp</li>
                            <li>Get premium within 30 minutes</li>
                        </ol>
                    </div>
                    
                    <div class="bg-yellow-50 p-3 rounded-lg mb-4 border border-yellow-200">
                        <p class="text-sm font-medium text-yellow-800">📌 Send payment to:</p>
                        <p class="text-lg font-bold text-center text-green-700">0348 5379389</p>
                    </div>
                    
                    <a href="${link}" target="_blank" 
                       class="block w-full bg-green-600 text-white px-6 py-4 rounded-lg 
                              hover:bg-green-700 transition duration-200 
                              text-center font-bold text-lg
                              transform hover:scale-105">
                        📱 Pay via WhatsApp Now
                    </a>
                    
                    <p class="text-xs text-gray-500 text-center mt-4">
                        ⏱️ Average activation: 30 minutes • 24/7 support
                    </p>
                </div>
            </div>
        `;
    }

    // New method: Just get the WhatsApp link (useful for buttons)
    getWhatsAppLink(userId, userName, userEmail) {
        return this.generateWhatsAppLink(userId, userName, userEmail);
    }
}

// Make it available everywhere
window.WhatsAppPayment = WhatsAppPayment;