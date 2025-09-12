import React, { useEffect, useState, useRef, useCallback } from 'react';
import './App.css';
import './animations.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-container">
        <div className="logo">TEAM UNO</div>
        <ul className="nav-menu">
          <li><a href="#home">Home</a></li>
          <li><a href="#work">Work</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </div>
    </nav>
  );
};

const ParticleSystem = () => {
  const canvasRef = useRef();
  const particles = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize particles
    for (let i = 0; i < 50; i++) {
      particles.current.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.current.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        
        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
        
        const dx = mouseRef.current.x - particle.x;
        const dy = mouseRef.current.y - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 100) {
          particle.x -= dx * 0.01;
          particle.y -= dy * 0.01;
        }
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.1 + (1 - distance / 200) * 0.3})`;
        ctx.fill();
      });
      
      requestAnimationFrame(animate);
    };
    
    animate();
    
    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-canvas" />;
};

const TextScramble = ({ text, trigger }) => {
  const [displayText, setDisplayText] = useState(text);
  const chars = '!<>-_\/[]{}—=+*^?#________';

  useEffect(() => {
    if (!trigger) return;
    
    let frame = 0;
    const animate = () => {
      let output = '';
      for (let i = 0; i < text.length; i++) {
        if (frame > i * 2) {
          output += text[i];
        } else {
          output += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      setDisplayText(output);
      
      if (frame < text.length * 2) {
        frame++;
        requestAnimationFrame(animate);
      }
    };
    animate();
  }, [text, trigger]);

  return <span>{displayText}</span>;
};

const MagneticButton = ({ children, onClick, className = '' }) => {
  const buttonRef = useRef();
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = buttonRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setPosition({ x: x * 0.3, y: y * 0.3 });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <button
      ref={buttonRef}
      className={`magnetic-button ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`
      }}
    >
      {children}
    </button>
  );
};

const Hero = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [loaded, setLoaded] = useState(false);
  const [scrambleActive, setScrambleActive] = useState(false);
  const heroRef = useRef();

  useEffect(() => {
    setLoaded(true);
    setTimeout(() => setScrambleActive(true), 1000);
    
    const handleMouseMove = (e) => {
      const rect = heroRef.current?.getBoundingClientRect();
      if (rect) {
        setMousePosition({ 
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height
        });
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const scrollToWork = () => {
    document.getElementById('work').scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section ref={heroRef} id="home" className="hero">
      <ParticleSystem />
      <div className="morphing-bg">
        <svg viewBox="0 0 200 200" className="morphing-shape">
          <defs>
            <linearGradient id="morphGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff6b6b" />
              <stop offset="50%" stopColor="#4ecdc4" />
              <stop offset="100%" stopColor="#45b7d1" />
            </linearGradient>
          </defs>
          <path className="morph-path" d="M40,-60C50,-45,55,-25,60,-5C65,15,70,35,65,50C60,65,45,75,25,80C5,85,-15,85,-35,80C-55,75,-75,65,-80,50C-85,35,-75,15,-70,-5C-65,-25,-65,-45,-50,-60C-35,-75,-15,-85,5,-90C25,-95,35,-75,40,-60Z" fill="url(#morphGradient)" />
        </svg>
      </div>
      <div className="cyber-grid"></div>
      <div className="hero-bg">
        <div className="gradient-orb orb-1" style={{
          transform: `translate(${mousePosition.x * 50}px, ${mousePosition.y * 30}px) rotate(${mousePosition.x * 20}deg)`
        }} />
        <div className="gradient-orb orb-2" style={{
          transform: `translate(${mousePosition.x * -30}px, ${mousePosition.y * 40}px) scale(${1 + mousePosition.y * 0.2})`
        }} />
        <div className="gradient-orb orb-3" style={{
          transform: `translate(${mousePosition.x * 20}px, ${mousePosition.y * -25}px) rotate(${-mousePosition.y * 30}deg)`
        }} />
      </div>
      <div className="hero-content">
        <div className="hero-badge glitch" data-text="Creative Digital Agency">
          <TextScramble text="Creative Digital Agency" trigger={scrambleActive} />
        </div>
        <h1 className={`hero-title ${loaded ? 'loaded' : ''}`}>
          <span className="line glitch-text" data-text="We create">We create</span>
          <span className="line glitch-text" data-text="digital experiences">digital experiences</span>
          <span className="line glitch-text" data-text="that matter">that matter</span>
        </h1>
        <p className={`hero-subtitle ${loaded ? 'loaded' : ''}`}>Crafting innovative solutions for forward-thinking brands</p>
        <MagneticButton className={`cta-button ${loaded ? 'loaded' : ''}`} onClick={scrollToWork}>
          <span className="btn-text">Explore Our Work</span>
          <div className="button-bg"></div>
          <div className="btn-particles"></div>
        </MagneticButton>
      </div>
      <div className="scroll-indicator floating" onClick={scrollToWork}>
        <div className="scroll-line"></div>
        <span className="scroll-text">Scroll</span>
      </div>
    </section>
  );
};

const ScrollReveal = ({ children, className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`${className} ${isVisible ? 'revealed' : ''}`}>
      {children}
    </div>
  );
};

const TiltCard = ({ children, className = '' }) => {
  const cardRef = useRef();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 10;
    const rotateY = (centerX - x) / 10;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-card ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
      }}
    >
      {children}
    </div>
  );
};

const Portfolio = () => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [filter, setFilter] = useState('all');
  
  const projects = [
    { title: "Brand Identity", desc: "Creative direction for modern brands", color: "#ff6b6b", category: "branding", year: "2024" },
    { title: "Web Development", desc: "Interactive digital experiences", color: "#4ecdc4", category: "web", year: "2024" },
    { title: "Digital Strategy", desc: "Strategic thinking for digital growth", color: "#45b7d1", category: "strategy", year: "2023" },
    { title: "Mobile App", desc: "Seamless mobile experiences", color: "#a55eea", category: "mobile", year: "2024" },
    { title: "E-commerce", desc: "Converting online stores", color: "#fd79a8", category: "web", year: "2023" },
    { title: "UI/UX Design", desc: "User-centered design solutions", color: "#fdcb6e", category: "design", year: "2024" }
  ];

  const filteredProjects = filter === 'all' ? projects : projects.filter(p => p.category === filter);
  const categories = ['all', 'branding', 'web', 'design', 'mobile', 'strategy'];

  return (
    <section id="work" className="portfolio">
      <div className="container">
        <ScrollReveal className="reveal-element">
          <h2 className="section-title split-text">Selected Work</h2>
          <div className="portfolio-filters">
            {categories.map(cat => (
              <MagneticButton 
                key={cat}
                className={`filter-btn ${filter === cat ? 'active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </MagneticButton>
            ))}
          </div>
        </ScrollReveal>
        <div className="portfolio-grid">
          {filteredProjects.map((project, index) => (
            <ScrollReveal key={`${project.title}-${filter}`} className="reveal-element">
              <TiltCard className={`portfolio-item ${hoveredIndex === index ? 'active' : ''}`}>
                <div 
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <div className="portfolio-image">
                    <div className="placeholder-img" style={{'--accent-color': project.color}}>
                      <div className="image-overlay"></div>
                      <div className="ripple-effect"></div>
                      <div className="project-info-overlay">
                        <span className="project-year">{project.year}</span>
                        <span className="project-category">{project.category}</span>
                      </div>
                    </div>
                  </div>
                  <div className="portfolio-info">
                    <h3 className="typewriter">{project.title}</h3>
                    <p>{project.desc}</p>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

const CountUp = ({ end, duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
          let startTime = null;
          const animate = (currentTime) => {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration, started]);

  return <span ref={ref}>{count}</span>;
};

const About = () => (
  <section id="about" className="about">
    <div className="container">
      <h2 className="section-title">About Us</h2>
      <div className="about-content">
        <p className="about-text">
          We are a creative digital agency focused on delivering exceptional 
          experiences through innovative design and technology.
        </p>
        <div className="stats">
          <div className="stat-item">
            <span className="stat-number"><CountUp end={50} />+</span>
            <span className="stat-label">Projects</span>
          </div>
          <div className="stat-item">
            <span className="stat-number"><CountUp end={5} />+</span>
            <span className="stat-label">Years</span>
          </div>
          <div className="stat-item">
            <span className="stat-number"><CountUp end={100} />%</span>
            <span className="stat-label">Satisfaction</span>
          </div>
        </div>
        <div className="team-grid">
          <div className="team-member">
            <div className="member-avatar"></div>
            <h4>Creative Director</h4>
            <p>Leading creative vision</p>
          </div>
          <div className="team-member">
            <div className="member-avatar"></div>
            <h4>Lead Developer</h4>
            <p>Technical excellence</p>
          </div>
          <div className="team-member">
            <div className="member-avatar"></div>
            <h4>UX Designer</h4>
            <p>User experience focus</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const FloatingInput = ({ type, placeholder, value, onChange, required }) => {
  const [focused, setFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);

  useEffect(() => {
    setHasValue(value.length > 0);
  }, [value]);

  return (
    <div className={`floating-input ${focused || hasValue ? 'active' : ''}`}>
      {type === 'textarea' ? (
        <textarea
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          rows="5"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
        />
      )}
      <label className="floating-label">{placeholder}</label>
      <div className="input-line"></div>
    </div>
  );
};

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setFormData({ name: '', email: '', message: '' });
    }, 2000);
  };

  return (
    <section id="contact" className="contact">
      <div className="container">
        <h2 className="section-title neon-text">Let's Work Together</h2>
        <div className="contact-grid">
          <div className="contact-info">
            <h3 className="glitch-text" data-text="Get in touch">Get in touch</h3>
            <p className="contact-text">Ready to start your next project?</p>
            <div className="contact-methods">
              <a href="mailto:hello@teamuno.co" className="contact-method hover-lift">
                <span className="method-label">Email</span>
                <span className="method-value">hello@teamuno.co</span>
                <div className="method-bg"></div>
              </a>
              <div className="contact-method hover-lift">
                <span className="method-label">Phone</span>
                <span className="method-value">+1 (555) 123-4567</span>
                <div className="method-bg"></div>
              </div>
              <div className="contact-method hover-lift">
                <span className="method-label">Location</span>
                <span className="method-value">New York, NY</span>
                <div className="method-bg"></div>
              </div>
            </div>
          </div>
          <form className="contact-form glass-form" onSubmit={handleSubmit}>
            <FloatingInput
              type="text"
              placeholder="Your Name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
            <FloatingInput
              type="email"
              placeholder="Your Email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
            <FloatingInput
              type="textarea"
              placeholder="Your Message"
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              required
            />
            <MagneticButton className={`submit-btn pulse-btn ${isSubmitting ? 'submitting' : ''}`}>
              <span className="btn-text">{isSubmitting ? 'Sending...' : 'Send Message'}</span>
              <div className="btn-bg"></div>
              <div className="btn-shine"></div>
            </MagneticButton>
          </form>
        </div>
      </div>
    </section>
  );
};

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [cursorText, setCursorText] = useState('');
  const [cursorSize, setCursorSize] = useState(20);
  const [trail, setTrail] = useState([]);

  useEffect(() => {
    const updatePosition = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
      
      // Add trail effect
      setTrail(prev => {
        const newTrail = [{ x: e.clientX, y: e.clientY }, ...prev.slice(0, 5)];
        return newTrail;
      });
    };

    const handleMouseEnter = (e) => {
      setIsHovering(true);
      const text = e.target.getAttribute('data-cursor');
      if (text) setCursorText(text);
      
      if (e.target.matches('.portfolio-item, .magnetic-button')) {
        setCursorSize(60);
      }
    };
    
    const handleMouseLeave = () => {
      setIsHovering(false);
      setCursorText('');
      setCursorSize(20);
    };

    document.addEventListener('mousemove', updatePosition);
    
    const interactiveElements = document.querySelectorAll('a, button, .portfolio-item, .filter-btn, .magnetic-button');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
    });

    return () => {
      document.removeEventListener('mousemove', updatePosition);
      interactiveElements.forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, []);

  return (
    <>
      {trail.map((pos, index) => (
        <div
          key={index}
          className="cursor-trail"
          style={{
            left: pos.x,
            top: pos.y,
            opacity: (5 - index) / 5 * 0.3,
            transform: `translate(-50%, -50%) scale(${(5 - index) / 5 * 0.5})`
          }}
        />
      ))}
      <div 
        className={`cursor ${isHovering ? 'hovering' : ''} ${cursorText ? 'has-text' : ''}`}
        style={{
          left: position.x,
          top: position.y,
          width: cursorSize,
          height: cursorSize
        }}
      >
        {cursorText && <span className="cursor-text">{cursorText}</span>}
      </div>
    </>
  );
};

const LoadingScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className={`loading-screen ${progress === 100 ? 'complete' : ''}`}>
      <div className="loading-content">
        <div className="loading-logo">TEAM UNO</div>
        <div className="loading-bar">
          <div className="loading-progress" style={{ width: `${progress}%` }} />
        </div>
        <div className="loading-text">{progress}%</div>
      </div>
    </div>
  );
};

const MatrixRain = () => {
  const containerRef = useRef();

  useEffect(() => {
    const container = containerRef.current;
    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    
    const createChar = () => {
      const char = document.createElement('div');
      char.className = 'matrix-char';
      char.textContent = chars[Math.floor(Math.random() * chars.length)];
      char.style.left = Math.random() * 100 + '%';
      char.style.animationDuration = (Math.random() * 3 + 2) + 's';
      char.style.opacity = Math.random();
      container.appendChild(char);
      
      setTimeout(() => {
        if (container.contains(char)) {
          container.removeChild(char);
        }
      }, 5000);
    };

    const interval = setInterval(createChar, 100);
    return () => clearInterval(interval);
  }, []);

  return <div ref={containerRef} className="matrix-rain" />;
};

function App() {
  const [loading, setLoading] = useState(true);
  const [pageLoaded, setPageLoaded] = useState(false);

  const handleLoadingComplete = useCallback(() => {
    setLoading(false);
    setTimeout(() => setPageLoaded(true), 100);
  }, []);

  return (
    <div className="App">
      {loading && <LoadingScreen onComplete={handleLoadingComplete} />}
      <div className={`main-content ${pageLoaded ? 'loaded' : ''}`}>
        <MatrixRain />
        <CustomCursor />
        <Navbar />
        <Hero />
        <Portfolio />
        <ScrollReveal className="reveal-element">
          <About />
        </ScrollReveal>
        <ScrollReveal className="reveal-element">
          <Contact />
        </ScrollReveal>
      </div>
    </div>
  );
}

export default App;