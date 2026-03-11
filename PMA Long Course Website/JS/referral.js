// Generate referral code
function generateReferralCode(name) {
    const prefix = name.substring(0, 3).toUpperCase();
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}${random}`;
}

// Track referral
async function trackReferral(referrerCode, newUserId) {
    // Find referrer
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('referralCode', '==', referrerCode).get();
    
    if (!snapshot.empty) {
        const referrer = snapshot.docs[0];
        
        // Add to referrals collection
        await db.collection('referrals').add({
            referrerId: referrer.id,
            newUserId: newUserId,
            date: new Date().toISOString(),
            rewardClaimed: false
        });
        
        // Give reward after new user completes first quiz
        // We'll check later in gamification.js
    }
}

// Referral rewards page
const referralHTML = `
<div class="bg-white p-6 rounded-lg shadow">
    <h3 class="text-xl font-bold mb-4">Invite Friends, Earn Rewards</h3>
    
    <div class="bg-green-50 p-4 rounded-lg mb-4">
        <p class="text-sm text-gray-600">Your Referral Code:</p>
        <p class="text-2xl font-mono font-bold" id="referralCode">LOADING...</p>
    </div>
    
    <div class="grid grid-cols-3 gap-4 text-center mb-6">
        <div>
            <div class="text-2xl font-bold" id="referralCount">0</div>
            <div class="text-sm text-gray-600">Friends Joined</div>
        </div>
        <div>
            <div class="text-2xl font-bold" id="earnedCoins">0</div>
            <div class="text-sm text-gray-600">Coins Earned</div>
        </div>
        <div>
            <div class="text-2xl font-bold" id="freeDays">0</div>
            <div class="text-sm text-gray-600">Free Premium Days</div>
        </div>
    </div>
    
    <div class="border-t pt-4">
        <h4 class="font-bold mb-2">Rewards:</h4>
        <ul class="space-y-2 text-sm">
            <li>• 100 Army Coins per friend who joins</li>
            <li>• 200 Army Coins if friend completes first quiz</li>
            <li>• 1 free Premium day for every 3 friends</li>
        </ul>
    </div>
    
    <button onclick="shareReferral()" class="w-full bg-green-600 text-white py-2 rounded-lg mt-4">
        Share Your Code
    </button>
</div>
`;