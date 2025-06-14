
# IP Intel Discover 🌐

A modern, responsive web application for discovering comprehensive network intelligence about IP addresses and domains. Built with cutting-edge web technologies to provide fast, accurate, and visually appealing IP geolocation and network information.

![IP Intel Discover](https://img.shields.io/badge/Status-Active-success)
![Built with React](https://img.shields.io/badge/Built%20with-React-blue)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC)

## ✨ Features

### 🔍 IP Address Lookup
- **Direct IP Analysis**: Enter any valid IPv4 address to get detailed information
- **Domain Resolution**: Enter domain names (e.g., google.com) to automatically resolve to IP addresses
- **Real-time Results**: Instant lookup with loading states and error handling

### 📍 Comprehensive Information Display
- **Geographic Location**: City, region, country, and postal code
- **Network Details**: ISP/Organization information and timezone
- **Coordinates**: Precise latitude/longitude coordinates
- **Domain Resolution Status**: Clear indication when domains are resolved to IPs

### 🎨 Modern User Experience
- **Responsive Design**: Optimized for both mobile and desktop devices
- **Dark/Light Theme**: Toggle between themes with system preference detection
- **Animated UI**: Smooth animations and transitions powered by Framer Motion
- **Interactive Bubbles**: Dynamic background animations for visual appeal
- **Toast Notifications**: User-friendly feedback for all operations

### 🚀 Technical Features
- **Fast Performance**: Built with Vite for lightning-fast development and builds
- **Type Safety**: Full TypeScript implementation for robust code
- **Modern Styling**: Tailwind CSS with custom gradient designs
- **Accessibility**: Keyboard navigation and screen reader friendly

## 🛠️ Technology Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **API**: IPinfo.io for IP geolocation data
- **DNS Resolution**: Cloudflare DNS over HTTPS

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <YOUR_GIT_URL>
   cd <YOUR_PROJECT_NAME>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to see the application running.

### Building for Production

```bash
npm run build
```

The built files will be available in the `dist` directory.

## 📱 Usage

### IP Address Lookup
1. Enter a valid IPv4 address (e.g., `8.8.8.8`) in the search field
2. Click "Lookup" or press Enter
3. View comprehensive information about the IP address

### Domain Resolution
1. Enter a domain name (e.g., `google.com`) in the search field
2. The system will automatically resolve the domain to its IP address
3. View both the original domain and resolved IP information

### Theme Switching
- Use the toggle switch in the header to switch between light and dark themes
- The system will remember your preference and detect your system's theme preference

## 🎯 API Integration

This application uses the [IPinfo.io](https://ipinfo.io) API for IP geolocation data and Cloudflare's DNS over HTTPS for domain resolution. The service provides:

- Geographic location data
- ISP and organization information
- Timezone information
- Coordinate data
- Reliable domain-to-IP resolution

## 🎨 Design Features

- **Gradient Backgrounds**: Beautiful color gradients that adapt to light/dark themes
- **Glassmorphism**: Modern frosted glass effect on cards and components
- **Micro-interactions**: Hover effects and smooth transitions
- **Animated Bubbles**: Dynamic background elements for visual interest
- **Responsive Grid**: Adaptive layouts for different screen sizes

## 🔧 Configuration

The application works out of the box without additional configuration. However, you can customize:

- Theme preferences (automatically saved to localStorage)
- API endpoints (modify the fetch URLs in the code)
- Styling and animations (edit Tailwind classes and Framer Motion configs)

## 📊 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

This project is built with modern web standards and follows React best practices. To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on different devices
5. Submit a pull request

## 📄 License

This project is created for educational and demonstration purposes.

## 👨‍💻 Developer

**Daniel Favour Dohou**
- Portfolio: [dohoudanielfavour.vercel.app](https://dohoudanielfavour.vercel.app)
- Built with ❤️‍🔥 using modern web technologies

## 🌟 Deployment

### Lovable Platform
The easiest way to deploy is through the Lovable platform:
1. Open your Lovable project
2. Click "Share" → "Publish"
3. Your app will be live instantly

### Custom Domain
You can connect a custom domain through Lovable's domain settings in Project → Settings → Domains.

### Self-Hosting
Since this is a standard React application, you can deploy it to any static hosting service:
- Vercel
- Netlify
- GitHub Pages
- AWS S3
- Any other static hosting provider

---

**Discover the network intelligence behind every IP address and domain with IP Intel Discover!** 🚀
