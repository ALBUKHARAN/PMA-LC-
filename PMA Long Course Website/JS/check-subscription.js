// Function to check if user has access to premium features
async function checkPremiumAccess() {
    const user = auth.currentUser;
    if (!user) return false;
    
    const userDoc = await db.collection('users').doc(user.uid).get();
    const userData = userDoc.data();
    
    // No subscription at all
    if (!userData.subscription) return false;
    
    // Check if trial is still active
    if (userData.subscription.status === 'trial') {
        const trialEnds = new Date(userData.subscription.trialEnds);
        const now = new Date();
        
        if (now > trialEnds) {
            // Trial expired, update status
            await db.collection('users').doc(user.uid).update({
                'subscription.status': 'expired'
            });
            return false;
        }
        return true;
    }
    
    // Check if paid subscription is active
    if (userData.subscription.status === 'active') {
        const endDate = new Date(userData.subscription.endDate);
        const now = new Date();
        
        if (now > endDate) {
            // Subscription expired
            await db.collection('users').doc(user.uid).update({
                'subscription.status': 'expired'
            });
            return false;
        }
        return true;
    }
    
    return false;
}

// Use this in premium pages:
// if (!await checkPremiumAccess()) {
//     window.location.href = 'payment.html';
// }