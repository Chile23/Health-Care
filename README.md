# University Health Clinic Website

A professional, responsive website for a university health clinic built with HTML and CSS. This website is designed to be hosted on Windows Server (IIS).

## Files Included

- `index.html` - Main homepage with clinic overview, services preview, and quick information
- `services.html` - Detailed medical services page
- `about.html` - About us page with clinic history, mission, and team information
- `contact.html` - Contact page with appointment form, location details, and FAQ
- `styles.css` - Complete CSS styling with responsive design

## Website Features

- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Professional Medical Theme** - Clean blue color scheme appropriate for healthcare
- **Navigation** - Easy-to-use navigation menu across all pages
- **Service Listings** - Comprehensive medical services information
- **Appointment Form** - Online appointment request form
- **Contact Information** - Complete contact details with hours and location
- **Team Section** - Healthcare provider profiles
- **FAQ Section** - Common questions and answers

## Windows Server (IIS) Deployment Instructions

### Prerequisites
- Windows Server with IIS (Internet Information Services) installed
- Administrative access to the server

### Deployment Steps

1. **Copy Files to Server**
   - Copy all website files (index.html, services.html, about.html, contact.html, styles.css) to your server
   - Recommended location: `C:\inetpub\wwwroot\clinic` or your preferred web directory

2. **Configure IIS**
   - Open Internet Information Services (IIS) Manager
   - Right-click on "Sites" and select "Add Website"
   - Enter the following information:
     - **Site name**: UniversityHealthClinic
     - **Physical path**: Path to your website files (e.g., C:\inetpub\wwwroot\clinic)
     - **Port**: 80 (or your preferred port)
     - **Host name**: Your domain name (if applicable)
   - Click OK to create the site

3. **Set Permissions**
   - Right-click on your website folder in Windows Explorer
   - Go to Properties > Security
   - Add "IUSR" and "IIS_IUSRS" with Read & Execute permissions
   - Ensure the Application Pool identity has appropriate permissions

4. **Configure Default Document**
   - In IIS Manager, select your website
   - Double-click "Default Document" in the center pane
   - Ensure "index.html" is at the top of the list
   - If not present, click "Add" and enter "index.html"

5. **Test the Website**
   - Open a web browser
   - Navigate to `http://localhost` (if using port 80) or your configured URL
   - Verify all pages load correctly
   - Test navigation between pages
   - Check responsive design on different screen sizes

### Optional Configuration

**Enable HTTPS (SSL)**
- Obtain an SSL certificate for your domain
- In IIS Manager, select your website
- Click "Bindings" in the right pane
- Add HTTPS binding with your SSL certificate

**Configure Custom Error Pages**
- In IIS Manager, select your website
- Double-click "Error Pages"
- Add custom error pages for 404, 500, etc.

**Enable Compression**
- In IIS Manager, select your website
- Double-click "Compression"
- Enable both static and dynamic content compression

## Browser Compatibility

This website is compatible with:
- Chrome (latest version)
- Firefox (latest version)
- Safari (latest version)
- Microsoft Edge (latest version)
- Internet Explorer 11+

## Customization

To customize the website for your specific university:

1. **Update Contact Information**
   - Edit phone numbers, email addresses, and physical address in all HTML files

2. **Change Branding**
   - Update the clinic name and tagline in the navigation section of each HTML file
   - Modify colors in styles.css by changing the color codes

3. **Add Your Team**
   - Replace the placeholder team members in about.html with actual staff information

4. **Update Services**
   - Modify the services list in services.html to match your actual offerings

5. **Add Real Images**
   - Replace emoji icons with actual images of your facility, staff, and services

## Form Handling

The appointment form in contact.html connects to a Node.js backend with a booking API. The backend stores appointment requests in `data/database.sqlite` and exposes an admin login flow for appointment review.

### Backend setup

1. Install dependencies:
   ```bash
   cd /home/threat23/Desktop/Task
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Open the website at `http://localhost:3000`
4. Access the admin dashboard at `http://localhost:3000/admin`

### Windows Server / IIS hosting

If you want to host the full Node.js backend on Windows Server with IIS, the included `web.config` is configured for `iisnode` and will forward requests to `server.js` while still serving static files.

If you prefer to host only the static files on IIS, copy the HTML/CSS files to your IIS site root and use the Node backend separately behind a reverse proxy or as a standalone service.

### Default admin credentials

- Username: `admin`
- Password: `clinic123`

You can customize login credentials with environment variables:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`

## Support

For issues or questions about the website deployment on Windows Server, consult:
- Microsoft IIS Documentation: https://docs.microsoft.com/en-us/iis
- Your server administrator

## License

This website template is provided as-is for university use. Modify as needed for your specific requirements.
