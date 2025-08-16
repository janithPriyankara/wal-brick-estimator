/**
 * Area Calculator Utility
 * Calculates wall area from drawn paths and estimates brick requirements
 */

// Sri Lankan standard brick dimensions (in cm)
export const BRICK_DIMENSIONS = {
  LENGTH: 20.5, // cm
  WIDTH: 9.5,   // cm
  HEIGHT: 7.5,  // cm
};

// Convert brick face area to square meters
export const BRICK_FACE_AREA = (BRICK_DIMENSIONS.LENGTH * BRICK_DIMENSIONS.HEIGHT) / 10000; // m²

export interface Point {
  x: number;
  y: number;
}

export interface CalculationResult {
  areaInSquareMeters: number;
  numberOfBricks: number;
  brickDimensions: typeof BRICK_DIMENSIONS;
}

/**
 * Parse SVG path string to extract points
 */
export function parsePathToPoints(pathString: string): Point[] {
  const points: Point[] = [];
  const commands = pathString.match(/[ML][\d.,\s-]+/g) || [];
  
  commands.forEach(command => {
    const type = command[0];
    const coords = command.slice(1).trim().split(/[\s,]+/).map(Number);
    
    if (type === 'M' || type === 'L') {
      for (let i = 0; i < coords.length; i += 2) {
        if (coords[i] !== undefined && coords[i + 1] !== undefined) {
          points.push({ x: coords[i], y: coords[i + 1] });
        }
      }
    }
  });
  
  return points;
}

/**
 * Calculate area of a polygon using the shoelace formula
 */
export function calculatePolygonArea(points: Point[]): number {
  if (points.length < 3) return 0;
  
  let area = 0;
  const n = points.length;
  
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  
  return Math.abs(area) / 2;
}

/**
 * Convert pixel area to real-world area
 * This is a simplified conversion - in a real app, you'd need calibration
 */
export function pixelAreaToRealArea(pixelArea: number, screenWidth: number, screenHeight: number): number {
  // Simplified conversion assuming the camera view represents approximately 2m x 3m area
  // This would need proper calibration in a real application
  const totalScreenPixels = screenWidth * screenHeight;
  const realWorldArea = 6; // 2m x 3m = 6 square meters
  
  const areaRatio = pixelArea / totalScreenPixels;
  return areaRatio * realWorldArea;
}

/**
 * Calculate number of bricks needed including mortar joints
 */
export function calculateBricksNeeded(areaInSquareMeters: number): number {
  // Add 10% for mortar joints and 5% for wastage
  const adjustmentFactor = 1.15;
  const bricksPerSquareMeter = 1 / BRICK_FACE_AREA;
  
  return Math.ceil(areaInSquareMeters * bricksPerSquareMeter * adjustmentFactor);
}

/**
 * Main calculation function
 */
export function calculateWallRequirements(
  paths: string[],
  screenWidth: number,
  screenHeight: number
): CalculationResult {
  if (paths.length === 0) {
    throw new Error('No drawing paths provided');
  }
  
  let totalPixelArea = 0;
  
  // Calculate area for each drawn path
  paths.forEach(pathString => {
    const points = parsePathToPoints(pathString);
    if (points.length >= 3) {
      const polygonArea = calculatePolygonArea(points);
      totalPixelArea += polygonArea;
    }
  });
  
  // Convert to real-world area
  const areaInSquareMeters = pixelAreaToRealArea(totalPixelArea, screenWidth, screenHeight);
  
  // Calculate number of bricks
  const numberOfBricks = calculateBricksNeeded(areaInSquareMeters);
  
  return {
    areaInSquareMeters,
    numberOfBricks,
    brickDimensions: BRICK_DIMENSIONS,
  };
}

/**
 * Validate drawing paths
 */
export function validateDrawingPaths(paths: string[]): boolean {
  if (paths.length === 0) return false;
  
  return paths.every(path => {
    const points = parsePathToPoints(path);
    return points.length >= 3; // Need at least 3 points to form a polygon
  });
}

/**
 * Get calculation summary text
 */
export function getCalculationSummary(result: CalculationResult): string {
  return `
Wall Area: ${result.areaInSquareMeters.toFixed(2)} m²
Estimated Bricks: ${result.numberOfBricks}
Brick Size: ${result.brickDimensions.LENGTH}cm × ${result.brickDimensions.WIDTH}cm × ${result.brickDimensions.HEIGHT}cm

Note: Calculation includes 10% for mortar joints and 5% for wastage.
  `.trim();
}

