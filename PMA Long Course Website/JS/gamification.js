// XP needed for each level (increases as you level up)
const XP_PER_LEVEL = {
    1: 0,      // Start at level 1
    2: 100,    // Need 100 XP to reach level 2
    3: 250,    // Need 250 XP total for level 3
    4: 500,
    5: 1000,
    6: 2000,
    7: 3500,
    8: 5500,
    9: 8000,
    10: 11000
};

// Calculate level based on XP
function calculateLevel(xp) {
    for (let level = 1; level <= 10; level++) {
        if (xp < XP_PER_LEVEL[level]) {
            return level - 1;
        }
    }
    return 10; // Max level
}

// Add XP to user
async function addXP(userId, xpAmount, reason) {
    const userRef = db.collection('users').doc(userId);
    
    // Use Firestore transaction to ensure accurate XP
    await db.runTransaction(async (transaction) => {
        const userDoc = await transaction.get(userRef);
        const userData = userDoc.data();
        
        const currentXP = userData.xp || 0;
        const newXP = currentXP + xpAmount;
        const newLevel = calculateLevel(newXP);
        
        // Update user
        transaction.update(userRef, {
            xp: newXP,
            level: newLevel,
            lastXPAdded: {
                amount: xpAmount,
                reason: reason,
                date: new Date().toISOString()
            }
        });
        
        // Check for level up achievements
        if (newLevel > (userData.level || 1)) {
            // Award level up bonus
            transaction.update(userRef, {
                coins: firebase.firestore.FieldValue.increment(newLevel * 50) // 50 coins per level
            });
            
            // Show level up notification (store in Firestore)
            await db.collection('notifications').add({
                userId: userId,
                type: 'level_up',
                level: newLevel,
                message: `🎉 Congratulations! You reached Level ${newLevel}!`,
                read: false,
                date: new Date().toISOString()
            });
        }
    });
}

// Update streak
async function updateStreak(userId) {
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data();
    
    const today = new Date().toDateString();
    const lastActive = userData.lastActive ? new Date(userData.lastActive).toDateString() : null;
    
    let newStreak = userData.streak || 0;
    
    if (lastActive === today) {
        // Already active today, no change
        return;
    }
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (lastActive === yesterday.toDateString()) {
        // Consecutive day, increase streak
        newStreak++;
        
        // Bonus XP for streak
        if (newStreak % 7 === 0) {
            // Weekly streak bonus
            await addXP(userId, 100, 'weekly_streak');
            await db.collection('notifications').add({
                userId: userId,
                type: 'streak_bonus',
                message: `🔥 7-day streak! You earned 100 bonus XP!`,
                read: false,
                date: new Date().toISOString()
            });
        }
    } else {
        // Streak broken
        newStreak = 1;
    }
    
    // Update user
    await userRef.update({
        streak: newStreak,
        lastActive: new Date().toISOString()
    });
}

// Award coins
async function addCoins(userId, coins, reason) {
    const userRef = db.collection('users').doc(userId);
    
    await userRef.update({
        coins: firebase.firestore.FieldValue.increment(coins)
    });
    
    // Log transaction
    await db.collection('coinTransactions').add({
        userId: userId,
        amount: coins,
        reason: reason,
        date: new Date().toISOString()
    });
}

// Check and award achievements
async function checkAchievements(userId) {
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data();
    
    // Get all achievements
    const achievementsSnapshot = await db.collection('achievements').get();
    
    for (const achievementDoc of achievementsSnapshot.docs) {
        const achievement = achievementDoc.data();
        
        // Check if already earned
        const earnedSnapshot = await db.collection('userAchievements')
            .where('userId', '==', userId)
            .where('achievementId', '==', achievementDoc.id)
            .get();
        
        if (!earnedSnapshot.empty) {
            continue; // Already earned
        }
        
        // Check conditions
        let earned = false;
        
        switch(achievement.condition) {
            case 'first_quiz':
                earned = (userData.completedQuizzes?.length || 0) >= 1;
                break;
            case 'perfect_score':
                // Check if any quiz had perfect score
                earned = userData.completedQuizzes?.some(q => q.score === q.total) || false;
                break;
            case 'streak_7':
                earned = (userData.streak || 0) >= 7;
                break;
            case 'level_5':
                earned = (userData.level || 1) >= 5;
                break;
        }
        
        if (earned) {
            // Award achievement
            await db.collection('userAchievements').add({
                userId: userId,
                achievementId: achievementDoc.id,
                earnedDate: new Date().toISOString(),
                claimed: false
            });
            
            // Award XP
            await addXP(userId, achievement.xpReward, `achievement_${achievementDoc.id}`);
            
            // Award coins
            await addCoins(userId, achievement.coinReward || 50, `achievement_${achievementDoc.id}`);
            
            // Create notification
            await db.collection('notifications').add({
                userId: userId,
                type: 'achievement',
                title: achievement.name,
                message: `🏆 You earned: ${achievement.name}! +${achievement.xpReward} XP`,
                read: false,
                date: new Date().toISOString()
            });
        }
    }
}