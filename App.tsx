/**
 * Brick Calculator App
 * An Android app to estimate the number of bricks needed for wall construction
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  StatusBar,
} from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import Svg, { Path } from 'react-native-svg';
import { calculateWallRequirements, validateDrawingPaths, getCalculationSummary } from './utils/AreaCalculator';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

function App() {
  const [hasPermission, setHasPermission] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingPath, setDrawingPath] = useState('');
  const [paths, setPaths] = useState<string[]>([]);
  const [showCamera, setShowCamera] = useState(true);
  const [calculationResult, setCalculationResult] = useState<{
    bricks: number;
    area: number;
  } | null>(null);

  const devices = useCameraDevices();
  const device = devices.back;
  const cameraRef = useRef<Camera>(null);

  React.useEffect(() => {
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    try {
      const permission = await Camera.requestCameraPermission();
      setHasPermission(permission === 'authorized');
    } catch (error) {
      console.error('Camera permission error:', error);
    }
  };

  const handleDrawStart = (event: any) => {
    const { locationX, locationY } = event.nativeEvent;
    setIsDrawing(true);
    setDrawingPath(`M${locationX},${locationY}`);
  };

  const handleDrawMove = (event: any) => {
    if (!isDrawing) return;
    const { locationX, locationY } = event.nativeEvent;
    setDrawingPath(prev => `${prev} L${locationX},${locationY}`);
  };

  const handleDrawEnd = () => {
    if (isDrawing && drawingPath) {
      setPaths(prev => [...prev, drawingPath]);
      setDrawingPath('');
    }
    setIsDrawing(false);
  };

  const undoLastPath = () => {
    setPaths(prev => prev.slice(0, -1));
  };

  const calculateBricks = () => {
    if (!validateDrawingPaths(paths)) {
      Alert.alert('Error', 'Please draw at least one complete wall area');
      return;
    }

    try {
      const result = calculateWallRequirements(paths, screenWidth, screenHeight);
      
      setCalculationResult({
        bricks: result.numberOfBricks,
        area: result.areaInSquareMeters,
      });
      setShowCamera(false);
    } catch (error) {
      Alert.alert('Calculation Error', 'Failed to calculate brick requirements. Please try again.');
      console.error('Calculation error:', error);
    }
  };

  const startNewCalculation = () => {
    setPaths([]);
    setDrawingPath('');
    setCalculationResult(null);
    setShowCamera(true);
  };

  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>
          Camera permission is required to use this app
        </Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>
          No camera device found
        </Text>
      </View>
    );
  }

  if (!showCamera && calculationResult) {
    return (
      <View style={styles.container}>
        <StatusBar backgroundColor="#1e40af" barStyle="light-content" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Calculation Results</Text>
        </View>
        
        <View style={styles.resultContainer}>
          <View style={styles.resultItem}>
            <Text style={styles.resultLabel}>Estimated Bricks</Text>
            <Text style={styles.resultValue}>{calculationResult.bricks}</Text>
          </View>
          
          <View style={styles.resultItem}>
            <Text style={styles.resultLabel}>Wall Area</Text>
            <Text style={styles.resultValue}>{calculationResult.area.toFixed(1)} m²</Text>
          </View>
          
          <View style={styles.brickPreview}>
            <Text style={styles.brickPreviewText}>
              Based on Sri Lankan standard brick size:
              {'\n'}20.5cm × 9.5cm × 7.5cm
            </Text>
          </View>
          
          <TouchableOpacity
            style={styles.newCalculationButton}
            onPress={startNewCalculation}
          >
            <Text style={styles.newCalculationButtonText}>NEW CALCULATION</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#000" barStyle="light-content" />
      
      <Camera
        ref={cameraRef}
        style={styles.camera}
        device={device}
        isActive={true}
      />
      
      {/* Drawing overlay */}
      <View
        style={styles.drawingOverlay}
        onTouchStart={handleDrawStart}
        onTouchMove={handleDrawMove}
        onTouchEnd={handleDrawEnd}
      >
        <Svg style={StyleSheet.absoluteFillObject}>
          {paths.map((path, index) => (
            <Path
              key={index}
              d={path}
              stroke="white"
              strokeWidth="3"
              fill="none"
            />
          ))}
          {drawingPath && (
            <Path
              d={drawingPath}
              stroke="white"
              strokeWidth="3"
              fill="none"
            />
          )}
        </Svg>
      </View>
      
      {/* Top controls */}
      <View style={styles.topControls}>
        <TouchableOpacity style={styles.controlButton}>
          <Text style={styles.controlButtonText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton}>
          <Text style={styles.controlButtonText}>⬜</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={undoLastPath}>
          <Text style={styles.controlButtonText}>↶</Text>
        </TouchableOpacity>
      </View>
      
      {/* Bottom controls */}
      <View style={styles.bottomControls}>
        <TouchableOpacity style={styles.captureButton}>
          <Text style={styles.captureButtonText}>📷</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.calculateButton} onPress={calculateBricks}>
          <Text style={styles.calculateButtonText}>Calculate</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  drawingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  topControls: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    zIndex: 2,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  controlButtonText: {
    color: 'white',
    fontSize: 20,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    zIndex: 2,
  },
  captureButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonText: {
    color: 'white',
    fontSize: 24,
  },
  calculateButton: {
    backgroundColor: '#000',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  calculateButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  permissionText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    margin: 20,
  },
  header: {
    backgroundColor: '#1e40af',
    paddingVertical: 20,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  resultContainer: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
  },
  resultItem: {
    marginBottom: 30,
  },
  resultLabel: {
    fontSize: 18,
    color: '#333',
    marginBottom: 5,
  },
  resultValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#000',
  },
  brickPreview: {
    backgroundColor: '#f5f5f5',
    padding: 20,
    borderRadius: 10,
    marginVertical: 20,
  },
  brickPreviewText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  newCalculationButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  newCalculationButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default App;

