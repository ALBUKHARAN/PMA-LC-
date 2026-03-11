// Complete subscription management system

class SubscriptionManager {
    constructor() {
        this.db = firebase.firestore();
    }

    // Start free trial
    async startTrial(userId, days = 3) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + days);

        await this.db.collection('users').doc(userId).update({
            subscription: {
                status: 'trial',
                type: 'premium',
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                trialUsed: true
            }
        });

        // Schedule trial expiry reminder
        await this.scheduleReminder(userId, endDate);
    }

    // Activate paid subscription
    async activatePremium(userId, paymentDetails) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 1); // 30 days

        await this.db.collection('users').doc(userId).update({
            subscription: {
                status: 'active',
                type: 'premium',
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                paymentMethod: paymentDetails.method,
                transactionId: paymentDetails.transactionId,
                autoRenew: true
            }
        });

        // Create invoice
        await this.createInvoice(userId, paymentDetails);
    }

    // Check subscription status
    async checkSubscription(userId) {
        const userDoc = await this.db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        
        if (!userData.subscription) {
            return { active: false, reason: 'no_subscription' };
        }

        const now = new Date();
        const endDate = new Date(userData.subscription.endDate);

        if (now > endDate) {
            // Expired
            await this.db.collection('users').doc(userId).update({
                'subscription.status': 'expired'
            });
            return { active: false, reason: 'expired' };
        }

        return { 
            active: true, 
            type: userData.subscription.type,
            daysLeft: Math.ceil((endDate - now) / (1000 * 60 * 60 * 24))
        };
    }

    // Create invoice
    async createInvoice(userId, paymentDetails) {
        const invoiceNumber = 'INV-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
        
        await this.db.collection('invoices').add({
            userId: userId,
            invoiceNumber: invoiceNumber,
            amount: paymentDetails.amount,
            currency: 'PKR',
            paymentMethod: paymentDetails.method,
            transactionId: paymentDetails.transactionId,
            date: new Date().toISOString(),
            status: 'paid'
        });

        // Send invoice email (use free EmailJS)
        await this.sendInvoiceEmail(userId, invoiceNumber);
    }

    // Schedule reminders
    async scheduleReminder(userId, expiryDate) {
        const reminderDate = new Date(expiryDate);
        reminderDate.setDate(reminderDate.getDate() - 3); // 3 days before

        await this.db.collection('reminders').add({
            userId: userId,
            type: 'subscription_expiry',
            scheduledFor: reminderDate.toISOString(),
            expiryDate: expiryDate.toISOString(),
            sent: false
        });
    }

    // Send invoice email (using EmailJS - free)
    async sendInvoiceEmail(userId, invoiceNumber) {
        // Get user email
        const userDoc = await this.db.collection('users').doc(userId).get();
        const userData = userDoc.data();

        // Use EmailJS (free tier: 200 emails/month)
        emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
            to_email: userData.email,
            to_name: userData.fullName,
            invoice_number: invoiceNumber,
            amount: '500 PKR',
            date: new Date().toLocaleDateString()
        });
    }
}