// Use this template to quickly add questions
const questionTemplates = {
    // PMA Initial Test
    pmaInitial: [
        {
            topic: "pakistan_studies",
            difficulty: "easy",
            questions: [
                {
                    text: "What is the national language of Pakistan?",
                    options: ["Punjabi", "Urdu", "Sindhi", "Pashto"],
                    correct: 1,
                    explanation: "Urdu is the national language, though English is official."
                },
                // Add more...
            ]
        },
        {
            topic: "general_knowledge",
            difficulty: "medium",
            questions: [
                // Add more...
            ]
        }
    ],
    
    // ISSB Psychological
    issbPsych: [
        {
            text: "In a situation of conflict, you usually:",
            options: [
                "Confront immediately",
                "Avoid and wait",
                "Seek compromise",
                "Ask for help"
            ],
            correct: 2, // No right/wrong, but scoring based on military psychology
            scoring: {
                "Confront immediately": 2,
                "Avoid and wait": 1,
                "Seek compromise": 5,
                "Ask for help": 3
            }
        }
    ]
};