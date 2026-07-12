# S.IT in the Web / WebSIT
A comprehensive, web-based attendance and seating management application designed for classrooms and offices. Create intuitive room layouts, manage attendee lists, handle course configurations, and automate seating assignments.

## Project Background
**WebSIT** was an educational project developed during the first year of my Software Development apprenticeship in 2023. While primarily created for learning purposes and to be applied within our apprentices laboratory, it has practical applications in real classroom and office environments.
**Language**: German (UI and code comments)

## Table of Contents

- [Features](#features)
- [Stack](#stack)
- [Project Structure](#project_structure)
- [Installation](#installation)
- [Usage](#usage)
- [License](#license)
- [Contributing](#contributing)
- [Credits](#credits)
- [Contact](#contact)

## Features

- **Room Layout Management** – Design and customize room layouts with configurable grid-based seat arrangements
- **Attendee Lists** – Build and maintain participant lists with flexible validity periods
- **Seating Plans** – Create, edit, and manage multiple seating configurations
- **Automatic Assignments** – Intelligently assign attendees to seats with one click
- **Manual Assignments** – Fine-tune seating arrangements with point-and-click controls
- **Assignment Persistence** – Save and load seating assignments for reuse
- **Group Tools** – Divide attendees into groups based on customizable criteria
- **Multi-Plan Support** – Work with multiple rooms, seating plans and attendee lists simultaneously

## Stack

- **Frontend**: [![HTML5|88](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#) [![CSS](https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css&logoColor=white)](#) [![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#) [![jQuery](https://img.shields.io/badge/jQuery-0769AD?style=for-the-badge&logo=jquery&logoColor=white)](#) 
- **Backend**: [![PHP](https://img.shields.io/badge/php-8.0%2B-777BB4?logo=php)](https://www.php.net/releases/)

## Project Structure

```
web-sit/
├── index.html              # Main application interface
├── JS/                     
│   └── refactoredWebSIT.js # Core application logic
├── CSS/                    
│   ├── staticStyles.css    # Static styling
│   └── dynamicStyles.css   # Dynamic styling
├── PHP/                   
│   ├── _func*.php          # Reusable php functions
│   ├── _varDataPath*.php   # Sets DATA_PATH through import
│   ├── cleanData.php       # Checks for expired Lists and deletes them
│   ├── loadFiles.php       # Sends requested files to the client
│   ├── removeFile.php      # Removes requested File
│   └── writeData.php       # Validates and saves incomming data 
```

## Installation

1. Clone the repository:
   ```bash
   git clone https://codeberg.org/kappa-dev/web-sit
   ```

2. Deploy to your web server:
   - Copy all files to your web server's document root
   - Ensure PHP is properly configured

## Usage
### Creating a Seating Plan

1. Navigate to **Sitzpläne** (Seating Plans) in the main menu
2. Click **NEU ERSTELLEN** (Create New)
3. Enter the plan name, number of columns and rows
4. Click **Layout erstellen** (Create Layout)
5. Save your layout

### Managing Attendee Lists

1. Go to **Teilnehmerlisten** (Attendee Lists)
2. Click **NEU ERSTELLEN** (Create New)
3. Enter the list name and select validity duration
4. Add participants one by one
5. Save the list

### Assigning Seats

1. Open a seating plan from **Sitzpläne**
2. Select an attendee list from the dropdown
3. Use **Automatische Zuweisung** (Automatic Assignment) for quick assignment, or
4. Use **Manuelle Zuweisung** (Manual Assignment) for fine-tuned control
5. Save your assignment for future use

### Using Group Tools

1. Navigate to **Gruppentools** (Group Tools)
2. Select an attendee list
3. Specify the group size and division method
4. Click **Aufteilung berechnen** (Calculate Distribution)
5. View the calculated groups in the table

## License
This project is licensed under the **GNU General Public License v3.0** - see the `LICENSE` file for details.

## Contributing
Contributions are welcome! Please feel free to submit pull requests or open issues for bug reports and feature suggestions.

## Credits
Special Thanks to my former coworkers who advised me on designing the frontend

## Contact
Maintained by kappa-dev — codeberg@kappa-dev.de
