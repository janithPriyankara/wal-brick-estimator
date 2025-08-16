# Brick Calculator App

An Android application that estimates the number of bricks needed to build a wall using camera functionality and image processing.

## Features

- **Camera Integration**: Use your phone's camera to capture images of the wall area
- **Interactive Drawing**: Draw wall boundaries directly on the camera view
- **Accurate Calculations**: Calculate brick requirements based on Sri Lankan standard brick dimensions
- **Real-time Results**: Get instant estimates including wall area and number of bricks needed

## Sri Lankan Standard Brick Specifications

The app uses the official Sri Lankan standard brick dimensions:
- **Length**: 20.5 cm
- **Width**: 9.5 cm  
- **Height**: 7.5 cm

## How It Works

1. **Capture**: Open the app and point your camera at the wall area
2. **Draw**: Use your finger to draw the outline of the wall on the screen
3. **Calculate**: Tap the "Calculate" button to get your brick estimate
4. **Results**: View the estimated number of bricks and wall area

## Technical Features

### Area Calculation Algorithm
- Uses the shoelace formula for polygon area calculation
- Converts pixel coordinates to real-world measurements
- Includes adjustments for mortar joints (10%) and wastage (5%)

### Drawing Tools
- Line drawing tool for precise wall outlines
- Rectangle tool for quick rectangular walls
- Undo functionality to correct mistakes
- Visual feedback with white stroke overlay

## Installation Requirements

### Development Environment
- Node.js 20.18.0 or higher
- React Native CLI
- Android Studio with SDK
- Java 17 JDK

### Android Device Requirements
- Android 6.0 (API level 23) or higher
- Camera permission
- Storage permission for saving calculations

## Project Structure

```
BrickCalculatorApp/
├── App.tsx                 # Main application component
├── utils/
│   └── AreaCalculator.ts   # Area calculation utilities
├── android/                # Android-specific configuration
├── ios/                    # iOS configuration (future)
└── package.json           # Dependencies and scripts
```

## Key Components

### Main App (App.tsx)
- Camera view with drawing overlay
- Touch event handling for drawing
- Navigation between camera and results screens
- Permission management

### Area Calculator (utils/AreaCalculator.ts)
- Path parsing from SVG drawing data
- Polygon area calculation using shoelace formula
- Pixel-to-real-world conversion
- Brick quantity estimation with adjustments

## Building the App

### Prerequisites
1. Install Java 17:
   ```bash
   sudo apt install openjdk-17-jdk
   export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
   ```

2. Install Android SDK and set ANDROID_HOME:
   ```bash
   export ANDROID_HOME=$HOME/Android/Sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/tools
   export PATH=$PATH:$ANDROID_HOME/tools/bin
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```

### Build Commands
```bash
# Install dependencies
npm install

# Build debug APK
cd android && ./gradlew assembleDebug

# Build release APK
cd android && ./gradlew assembleRelease
```

## Dependencies

### Core Dependencies
- `react-native`: 0.81.0 - Main framework
- `react-native-vision-camera`: Camera functionality
- `react-native-svg`: Drawing overlay support

### Development Dependencies
- `@react-native-community/cli`: React Native CLI tools
- `typescript`: Type safety
- `eslint`: Code linting

## Permissions

The app requires the following Android permissions:
- `CAMERA`: Access device camera
- `WRITE_EXTERNAL_STORAGE`: Save calculation data
- `READ_EXTERNAL_STORAGE`: Access saved data

## Usage Instructions

### Step 1: Camera Setup
1. Launch the app
2. Grant camera permissions when prompted
3. Point camera at the wall you want to measure

### Step 2: Drawing the Wall
1. Use your finger to trace the outline of the wall
2. Draw complete polygons for accurate area calculation
3. Use the undo button (↶) to remove incorrect lines
4. Multiple separate areas can be drawn for complex walls

### Step 3: Getting Results
1. Tap the "Calculate" button when drawing is complete
2. View the estimated number of bricks needed
3. Check the calculated wall area in square meters
4. Tap "NEW CALCULATION" to start over

## Calculation Methodology

### Area Conversion
The app converts drawn pixel areas to real-world measurements using a simplified calibration method. For production use, this should be enhanced with:
- Reference object calibration
- Distance measurement integration
- Camera focal length compensation

### Brick Estimation Formula
```
Total Bricks = (Wall Area ÷ Brick Face Area) × Adjustment Factor
```

Where:
- Brick Face Area = 20.5cm × 7.5cm = 153.75 cm²
- Adjustment Factor = 1.15 (includes 10% mortar joints + 5% wastage)

## Future Enhancements

### Planned Features
- Multiple brick size support
- Photo capture and annotation
- Calculation history
- Export functionality
- Improved calibration methods
- Cost estimation integration

### Technical Improvements
- Enhanced image processing algorithms
- Machine learning for automatic wall detection
- Cloud sync for calculations
- Offline mode support

## Troubleshooting

### Common Issues

**Camera not working:**
- Check camera permissions in device settings
- Ensure camera is not being used by another app
- Restart the application

**Build failures:**
- Verify Java 17 is installed and JAVA_HOME is set
- Check Android SDK installation and ANDROID_HOME
- Clear gradle cache: `./gradlew clean`

**Calculation errors:**
- Ensure complete polygon drawing (closed shapes)
- Draw larger areas for better accuracy
- Avoid very small or overlapping drawings

## Support

For technical support or feature requests, please refer to the project documentation or contact the development team.

## License

This project is developed for educational and practical use in construction planning. Please ensure compliance with local building codes and regulations when using brick estimates for actual construction projects.

