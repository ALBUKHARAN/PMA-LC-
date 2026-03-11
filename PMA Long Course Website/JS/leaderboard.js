// Update leaderboard after quiz completion
async function updateLeaderboard(userId, score, quizId) {
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data();
    
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    weekStart.setHours(0, 0, 0, 0);
    
    // Update weekly leaderboard
    const weeklyRef = db.collection('leaderboards').doc('weekly');
    
    await db.runTransaction(async (transaction) => {
        const weeklyDoc = await transaction.get(weeklyRef);
        
        if (!weeklyDoc.exists) {
            // Create new weekly leaderboard
            transaction.set(weeklyRef, {
                startDate: weekStart.toISOString(),
                endDate: new Date(weekStart.getTime() + 7*24*60*60*1000).toISOString(),
                rankings: [{
                    userId: userId,
                    name: userData.fullName,
                    xp: userData.xp || 0,
                    score: score
                }]
            });
        } else {
            const data = weeklyDoc.data();
            let rankings = data.rankings || [];
            
            // Find if user already in rankings
            const userIndex = rankings.findIndex(r => r.userId === userId);
            
            if (userIndex >= 0) {
                // Update existing entry
                rankings[userIndex].xp = userData.xp;
                rankings[userIndex].score = (rankings[userIndex].score || 0) + score;
            } else {
                // Add new entry
                rankings.push({
                    userId: userId,
                    name: userData.fullName,
                    xp: userData.xp,
                    score: score
                });
            }
            
            // Sort by XP (highest first)
            rankings.sort((a, b) => b.xp - a.xp);
            
            // Keep top 100
            rankings = rankings.slice(0, 100);
            
            transaction.update(weeklyRef, { rankings });
        }
    });
}

// Get leaderboard for display
async function getLeaderboard(type = 'weekly', limit = 10) {
    const leaderboardRef = db.collection('leaderboards').doc(type);
    const leaderboardDoc = await leaderboardRef.get();
    
    if (!leaderboardDoc.exists) {
        return [];
    }
    
    const data = leaderboardDoc.data();
    return (data.rankings || []).slice(0, limit);
}

// Display leaderboard in HTML
function displayLeaderboard(rankings, elementId) {
    const container = document.getElementById(elementId);
    if (!container) return;
    
    let html = '<table class="w-full">';
    html += '<tr class="border-b"><th class="text-left p-2">Rank</th><th class="text-left p-2">Name</th><th class="text-right p-2">XP</th></tr>';
    
    rankings.forEach((rank, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        html += `<tr class="border-b hover:bg-gray-50">
            <td class="p-2">${medal}</td>
            <td class="p-2">${rank.name}</td>
            <td class="p-2 text-right">${rank.xp} XP</td>
        </tr>`;
    });
    
    html += '</table>';
    container.innerHTML = html;
}