// about.js - Interactive About Page with Animations and Dynamic Content

// Team Member Data
const teamMembers = [
    {
        id: 1,
        name: "Chintha Reddy Vishwadeep Reddy",
        role: "Lead Developer & AI Architect",
        bio: "Full-stack developer specializing in AI integration and computer vision. Passionate about creating intelligent systems that solve real-world problems.",
        image: "reddy.jpeg",
        social: {
            linkedin: "#",
            github: "#",
            twitter: "#"
        },
        expertise: ["AI/ML", "Computer Vision", "Python", "Flask", "React"],
        funFact: "Built his first AI model at age 16",
        quote: "AI is not just technology, it's the future of human experience."
    },
    {
        id: 2,
        name: "Pruthviraj S",
        role: "AR/VR Specialist",
        bio: "Expert in augmented reality and 3D rendering technologies. Creates immersive experiences that bridge digital and physical worlds.",
        image: "Pruthviraj.jpeg",
        social: {
            linkedin: "#",
            github: "#",
            twitter: "#"
        },
        expertise: ["AR/VR", "Three.js", "WebGL", "Unity", "3D Modeling"],
        funFact: "Loves creating digital fashion collections",
        quote: "AR will change how we experience fashion forever."
    },
    {
        id: 3,
        name: "Prashanth S",
        role: "Backend Engineer",
        bio: "Specializes in scalable cloud architecture and data pipelines. Ensures Retail-genie runs smoothly for millions of users.",
        image: "Prashanth.jpeg",
        social: {
            linkedin: "#",
            github: "#",
            twitter: "#"
        },
        expertise: ["Cloud Architecture", "Python", "Go", "Kubernetes", "Databases"],
        funFact: "Can deploy a server in under 5 minutes",
        quote: "Scalability isn't an option, it's a necessity."
    },
    {
        id: 4,
        name: "Chaitra M",
        role: "UX/UI Designer",
        bio: "Creates seamless, luxurious user experiences that delight. Passionate about making technology accessible and beautiful.",
        image: "chaait.jpeg",
        social: {
            linkedin: "#",
            github: "#",
            twitter: "#"
        },
        expertise: ["UI/UX Design", "Figma", "User Research", "Prototyping", "Design Systems"],
        funFact: "Has designed interfaces for 50+ apps",
        quote: "Great design is invisible. Great experience is memorable."
    }
];

// Timeline Data
const timelineData = [
    {
        year: "2024",
        title: "The Idea is Born",
        description: "After countless frustrating online shopping experiences, our founders decided to create a solution that would eliminate the guesswork from online shopping."
    },
    {
        year: "2024",
        title: "Team Formation",
        description: "Gathered a diverse team of AI experts, fashion enthusiasts, and developers to bring the vision to life. Our team combines expertise from top tech companies."
    },
    {
        year: "2025",
        title: "First Prototype",
        description: "Launched the first working prototype featuring AR try-on and AI stylist capabilities. Early testers loved the concept and provided invaluable feedback."
    },
    {
        year: "2025",
        title: "Beta Launch",
        description: "Released beta version to 1,000 early adopters. Received overwhelming positive feedback and critical insights that shaped the final product."
    },
    {
        year: "2026",
        title: "Full Launch",
        description: "Retail-genie officially launches at Chronoverse'26, bringing AI-powered shopping to the world. Featured in major tech publications."
    }
];

// Statistics Data (animated)
const statsData = {
    users: 52483,
    verdicts: 245678,
    returnsSaved: 8765432
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    renderTeamMembers();
    renderTimeline();
    animateStats();
    initAnimations();
    setupScrollAnimations();
});

// Render team members
function renderTeamMembers() {
    const teamGrid = document.getElementById('teamGrid');
    if (!teamGrid) return;
    
    teamGrid.innerHTML = teamMembers.map(member => `
        <div class="team-card" onclick="showTeamMemberModal(${member.id})">
            <div class="team-image">
                <img src="${member.image}" alt="${member.name}">
            </div>
            <div class="team-info">
                <h3>${member.name}</h3>
                <div class="team-role">${member.role}</div>
                <p class="team-bio">${member.bio.substring(0, 100)}...</p>
                <div class="team-social">
                    <a href="${member.social.linkedin}" target="_blank"><i class="fab fa-linkedin-in"></i></a>
                    <a href="${member.social.github}" target="_blank"><i class="fab fa-github"></i></a>
                    <a href="${member.social.twitter}" target="_blank"><i class="fab fa-twitter"></i></a>
                </div>
            </div>
        </div>
    `).join('');
}

// Render timeline
function renderTimeline() {
    const timeline = document.getElementById('timeline');
    if (!timeline) return;
    
    timeline.innerHTML = timelineData.map((item, index) => `
        <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <div class="timeline-year">${item.year}</div>
                <div class="timeline-title">${item.title}</div>
                <div class="timeline-desc">${item.description}</div>
            </div>
        </div>
    `).join('');
}

// Animate statistics with counter
function animateStats() {
    const statUsers = document.getElementById('statUsers');
    const statVerdicts = document.getElementById('statVerdicts');
    const statReturns = document.getElementById('statReturns');
    
    if (!statUsers || !statVerdicts || !statReturns) return;
    
    animateNumber(statUsers, 0, statsData.users, 2000);
    animateNumber(statVerdicts, 0, statsData.verdicts, 2000);
    animateNumber(statReturns, 0, statsData.returnsSaved, 2000);
}

function animateNumber(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        
        if (end >= 1000000) {
            element.textContent = (current / 1000000).toFixed(1) + 'M';
        } else if (end >= 1000) {
            element.textContent = (current / 1000).toFixed(1) + 'K';
        } else {
            element.textContent = current;
        }
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Show team member modal
function showTeamMemberModal(memberId) {
    const member = teamMembers.find(m => m.id === memberId);
    if (!member) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${member.name}</h3>
                <span class="modal-close" onclick="closeModal()">&times;</span>
            </div>
            <div class="modal-body">
                <img src="${member.image}" alt="${member.name}" style="width: 100%; border-radius: 16px; margin-bottom: 1rem;">
                <div style="color: #D4AF37; margin-bottom: 0.5rem;">${member.role}</div>
                <p style="margin-bottom: 1rem; line-height: 1.6;">${member.bio}</p>
                <div style="margin-bottom: 1rem;">
                    <strong>Expertise:</strong>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;">
                        ${member.expertise.map(skill => `<span style="background: rgba(212,175,55,0.1); padding: 0.25rem 0.75rem; border-radius: 100px; font-size: 0.75rem;">${skill}</span>`).join('')}
                    </div>
                </div>
                <div style="margin-bottom: 1rem;">
                    <strong>Fun Fact:</strong>
                    <p style="margin-top: 0.25rem;">🎉 ${member.funFact}</p>
                </div>
                <div>
                    <strong>Favorite Quote:</strong>
                    <p style="margin-top: 0.25rem; font-style: italic;">"${member.quote}"</p>
                </div>
                <div style="margin-top: 1.5rem; display: flex; gap: 1rem; justify-content: center;">
                    <a href="${member.social.linkedin}" target="_blank" style="color: #D4AF37;"><i class="fab fa-linkedin-in fa-lg"></i></a>
                    <a href="${member.social.github}" target="_blank" style="color: #D4AF37;"><i class="fab fa-github fa-lg"></i></a>
                    <a href="${member.social.twitter}" target="_blank" style="color: #D4AF37;"><i class="fab fa-twitter fa-lg"></i></a>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

// Close modal
function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.remove();
    }
}

// Initialize GSAP animations
function initAnimations() {
    // Hero section animation
    gsap.from(".about-hero h1", {
        duration: 1,
        y: 50,
        opacity: 0,
        ease: "power3.out"
    });
    
    gsap.from(".about-hero p", {
        duration: 1,
        y: 30,
        opacity: 0,
        delay: 0.3,
        ease: "power3.out"
    });
    
    // Mission cards animation
    gsap.from(".mission-card", {
        scrollTrigger: {
            trigger: ".mission-section",
            start: "top 80%",
        },
        duration: 0.6,
        y: 30,
        opacity: 0,
        stagger: 0.1,
        ease: "power3.out"
    });
    
    // Story section animation
    gsap.from(".story-content", {
        scrollTrigger: {
            trigger: ".story-section",
            start: "top 80%",
        },
        duration: 0.8,
        x: -50,
        opacity: 0,
        ease: "power3.out"
    });
    
    gsap.from(".story-image", {
        scrollTrigger: {
            trigger: ".story-section",
            start: "top 80%",
        },
        duration: 0.8,
        x: 50,
        opacity: 0,
        ease: "power3.out"
    });
}

// Setup scroll animations
function setupScrollAnimations() {
    // Animate elements when they come into view
    const animatedElements = document.querySelectorAll('.mission-card, .value-card, .team-card, .timeline-item');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    animatedElements.forEach(el => observer.observe(el));
}

// Parallax effect on scroll
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.about-hero');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        hero.style.opacity = 1 - scrolled / 800;
    }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add hover effect for team cards
document.addEventListener('mouseover', (e) => {
    const teamCard = e.target.closest('.team-card');
    if (teamCard) {
        const image = teamCard.querySelector('.team-image img');
        if (image) {
            image.style.transform = 'scale(1.05)';
        }
    }
});

document.addEventListener('mouseout', (e) => {
    const teamCard = e.target.closest('.team-card');
    if (teamCard) {
        const image = teamCard.querySelector('.team-image img');
        if (image) {
            image.style.transform = 'scale(1)';
        }
    }
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});

// Export functions for global access
window.showTeamMemberModal = showTeamMemberModal;
window.closeModal = closeModal;

// Add particle effect for background (optional)
function createParticles() {
    const bg = document.querySelector('.gradient-bg');
    if (!bg) return;
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: rgba(212, 175, 55, 0.3);
            border-radius: 50%;
            top: ${Math.random() * 100}%;
            left: ${Math.random() * 100}%;
            animation: float ${5 + Math.random() * 10}s linear infinite;
            animation-delay: ${Math.random() * 5}s;
        `;
        bg.appendChild(particle);
    }
}

// Add floating animation style
const style = document.createElement('style');
style.textContent = `
    @keyframes float {
        0% {
            transform: translateY(0) translateX(0);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateY(-100vh) translateX(${Math.random() * 100 - 50}px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize particles
createParticles();

// Log initialization
console.log('About page initialized with interactive features');