# CPU Scheduling Simulator

A dynamic, animated web application for visualizing and comparing CPU scheduling algorithms using vanilla HTML, CSS, and JavaScript.

## 🌿 Features

### Design
- **Clean & Minimal UI** - Lightweight and professional design
- **Pastel Green Theme** - Eco-friendly color palette with soft, calming shades
- **Animated Background** - Floating leaves with smooth fade animations
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Smooth Animations** - Cards, buttons, and transitions throughout

### Algorithms Supported
1. **FCFS (First Come First Served)** - Simplest scheduling algorithm
2. **SJF (Shortest Job First)** - Non-preemptive scheduling
3. **SRTF (Shortest Remaining Time First)** - Preemptive scheduling
4. **Round Robin** - Fair scheduling with time quantum

### Pages

#### 1. Landing Page (`index.html`)
- App overview and features
- Login/Signup buttons
- Educational information about scheduling algorithms

#### 2. Signup Page (`signup.html`)
- Create account with username, email, and password
- localStorage-based authentication
- Input validation

#### 3. Login Page (`login.html`)
- Email and password authentication
- Session management
- Redirect to dashboard after login

#### 4. Dashboard (`dashboard.html`)
- Overview of all four algorithms
- Quick navigation cards
- Educational information about each algorithm
- Compare all algorithms button

#### 5. Individual Algorithm Pages
- **FCFS** (`fcfs.html`)
- **SJF** (`sjf.html`)
- **SRTF** (`srtf.html`)
- **Round Robin** (`roundrobin.html`)

Each page includes:
- Process input section (arrival time, burst time)
- Interactive calculator
- Animated Gantt chart
- Performance metrics
- Detailed results table

#### 6. Comparison Page (`compare.html`)
- Run all four algorithms on the same input
- Side-by-side Gantt charts
- Comparison table
- Algorithm analysis and recommendations

## 🚀 Getting Started

### Quick Start
1. Open `index.html` in a web browser
2. Create an account or use existing credentials
3. Navigate to dashboard
4. Select an algorithm or compare all

### Using a Local Server (Recommended)
```bash
cd c:\final_cpu_scheduling
python -m http.server 8000
```
Then open: `http://localhost:8000`

## 📊 Input Parameters

### For All Algorithms
- **Number of Processes**: 1-10 processes
- **Arrival Time**: When process enters ready queue
- **Burst Time**: How long process needs CPU

### For Round Robin Only
- **Time Quantum**: Fixed time slice (1-50 ms)

## 📈 Output Metrics

Each simulation displays:
- **Gantt Chart** - Visual timeline of process execution
- **Average Waiting Time** - Mean time process waits in ready queue
- **Average Turnaround Time** - Mean time from arrival to completion
- **CPU Utilization** - Percentage of CPU actively executing
- **Detailed Table** - Per-process metrics

## 🎨 Design Specifications

### Color Palette
- Primary Green: `#81c784`
- Secondary Green: `#a8d5ba`
- Light Green: `#c8e6c9`
- Pale Green: `#e8f5e9`
- Dark Green: `#558b2f`

### Typography
- Clean sans-serif font (Segoe UI)
- Professional and readable

### Animations
- Floating leaf background animation
- Smooth page transitions
- Card hover effects
- Gantt chart block reveal animation
- Button interactions

## 💾 Data Storage

- **User Data**: Stored in browser localStorage
- **Session**: Maintained while user is logged in
- **Calculations**: Performed in real-time, not stored

## 🔒 Security Notes

- Passwords stored locally (for demo purposes)
- No server-side storage
- Clear session on logout

## 📝 File Structure

```
final_cpu_scheduling/
├── index.html           # Landing page
├── login.html          # Login page
├── signup.html         # Signup page
├── dashboard.html      # Main dashboard
├── fcfs.html           # FCFS algorithm page
├── sjf.html            # SJF algorithm page
├── srtf.html           # SRTF algorithm page
├── roundrobin.html     # Round Robin algorithm page
├── compare.html        # Comparison page
├── style.css           # All CSS styling
├── script.js           # All JavaScript logic
├── assets/             # Images/resources folder
└── README.md           # This file
```

## 🌐 Browser Compatibility

- Chrome/Edge (Latest)
- Firefox (Latest)
- Safari (Latest)
- Mobile browsers

## 📚 Algorithm Explanations

### FCFS (First Come First Served)
- Simplest algorithm
- Processes execute in arrival order
- Non-preemptive
- Can cause "convoy effect"

### SJF (Shortest Job First)
- Orders processes by burst time
- Optimal for non-preemptive scheduling
- Minimizes average waiting time
- Risk of starvation for long jobs

### SRTF (Shortest Remaining Time First)
- Preemptive version of SJF
- Can interrupt running process for shorter job
- Theoretically optimal
- High context switching overhead

### Round Robin
- Each process gets fixed time quantum
- Fair CPU distribution
- Good for interactive systems
- Prevents starvation

## 🎯 Tips for Using

1. **Start Small** - Begin with 3-4 processes to understand concepts
2. **Compare Results** - Use comparison page to see which algorithm perform best
3. **Try Different Inputs** - Experiment with various arrival and burst times
4. **Check Analysis** - Read algorithm descriptions and insights

## ✨ Performance

- Lightweight: < 50KB total size
- Fast calculations: Real-time simulation
- Smooth animations: 60 FPS
- No external dependencies

## 📱 Mobile Friendly

- Responsive grid layouts
- Touch-friendly buttons
- Optimized for all screen sizes
- Mobile-optimized navigation

## 🐛 Known Limitations

- SRTF uses 1ms time slice for accuracy
- Arrival times should be 0 or positive
- Burst times must be at least 1
- Maximum 10 processes for UI clarity

## 🔄 Future Enhancements

- Export results to CSV/PDF
- Custom color schemes
- Animation speed control
- Priority scheduling algorithms
- Multi-core scheduling visualization

## 📄 License

Free to use and modify for educational purposes.

## 💡 Educational Value

Perfect for:
- Operating Systems courses
- Scheduling algorithm study
- Visual learners
- Assignment help and verification
- Teaching scheduling concepts

---

Created with ❤️ for OS learning
