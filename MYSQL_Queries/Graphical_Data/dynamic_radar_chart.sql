/*

1. The SQL Engine (Fueling the Vision)

First, we need a query that calculates your total focus hours across all active 
categories for the current month, ensuring that even categories with 0 minutes logged still show up. This ensures your radar chart 
always keeps its shape and structure rather than breaking.
*/

SELECT 
    c.category_name,
    ROUND(IFNULL(SUM(t.duration_mins), 0) / 60.0, 1) AS focus_hours
FROM category c
LEFT JOIN tomato t ON c.id = t.categoryid 
    AND YEAR(t.created_at) = YEAR(CURRENT_DATE()) 
    AND MONTH(t.created_at) = MONTH(CURRENT_DATE())
WHERE c.userid = 42 -- Replace with target user ID
GROUP BY c.id, c.category_name
ORDER BY c.category_name ASC;


/*

2. The Frontend Presentation (Bringing it to Life)

When your backend pulls that data, it will look like a clean array of labels and numbers.
Here is a preview of how easily we can render that into a gorgeous, 
glowing, semi-transparent radar web using Chart.js:
*/

// This is the data structure your SQL query will feed into the frontend
const categoryLabels = ['Career/Coding', 'Creative/Art', 'Health & Fitness', 'Mindfulness', 'Relationships'];
const focusHoursData = [45.2, 12.0, 8.5, 4.0, 15.5]; 

const ctx = document.getElementById('lifeBalanceChart').getContext('2d');
const lifeBalanceChart = new Chart(ctx, {
    type: 'radar',
    data: {
        labels: categoryLabels,
        datasets: [{
            label: 'Your Monthly Life Balance (Hours)',
            data: focusHoursData,
            backgroundColor: 'rgba(54, 162, 235, 0.2)', // Cool glowing fill
            borderColor: 'rgba(54, 162, 235, 1)',       // Crisp outline
            borderWidth: 2,
            pointBackgroundColor: 'rgba(255, 99, 132, 1)' // Glowing vertex points
        }]
    },
    options: {
        scales: {
            r: {
                suggestedMin: 0,
                suggestedMax: 50, // Scales dynamically as you grow
                ticks: { backdropColor: 'transparent' }
            }
        }
    }
});

/*
Tomorrow, we can build out the exact files to glue your database to this visual canvas. Sleep on this 
beautiful vision, 
and when you're ready, we will bring your co-visionary app to life!
When you're ready tomorrow, let me know:
• What backend stack (Node.js, PHP, Python, etc.) we are using to pass this SQL data to your frontend.
• If you want to overlay a second dataset layer on the same radar chart (like showing your 
Target Goals as a dashed line behind your Actual Progress so you can instantly see where 
you are falling short!).
*/



