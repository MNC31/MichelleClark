// Variables **********************************************

let currentShape = 0; //for choosing which "channel"

// for animation time
let startTime;
let duration = 4000; // 4 seconds in milliseconds
let morphSpeed = 5.0;
let finished = false;

//for morphable mesh surfaces on shapes
let baseVertices = [];
let currentVertices = [];
let targetVertices = [];
let normals = [];
let subdivisions = 20; //used for morphing

let trianglePoints; // for connectivity of mesh

//to rotate shape (see it as 3D)
let rotationAngle = 0;
let rotationSpeed = 0.008;
let rotationAxis;

//for random morphs
let jitterMask;
let pausedTime; //used for changing

//Per subdivision
let triangleColors;

//for morphs
let smoothStrength = 165;
let detailStrength = 55;
let tangentStrength = 35;
let jitterAmount = 35;

//for morph speed
let morphDuration = 5000;

//for TV interface
let tvFont;
let tvSmallFont;

//outer TV Body
let tvX = 40;
let tvY = 40;
let tvW = 1120;
let tvH = 1120;

//screen size
let screenX = tvX + 50;
let screenY = tvY + 75;
let screenW = 900;
let screenH = 900;

//right control panel
let controlX = screenX + screenW + 22;
let controlY = screenY;
let controlW = 100;
let controlH = screenH;

//bottom panel
let guideX = screenX;
let guideY = screenY + screenH + 25;
let guideW = screenW;
let guideH = 85;

let channelNames = [
  "OFF",
  "CUBE",
  "SPHERE",
  "PYRAMID",
  "CONE"
];

let staticAmount = 0;

//separate 3D layer for the mesh (p5.js needs this to mix 2D interface and 3D)
let pg3d;


// ********************************************* End Variables

//Setup **************************************************
function setup() {
  createCanvas(1200, 1200);
  
  //3D layer the size of the TV screen, camera matched to a 1200 x 1200 P3D sketch
  pg3d = createGraphics(screenW, screenH, WEBGL);
  pg3d.camera(0, 0, 1039.23, 0, 0, 0, 0, 1, 0);
  pg3d.perspective(2 * atan(450 / 1039.23), 1, 100, 10000);
  
  tvFont = "Verdana, sans-serif";
  tvSmallFont = "Verdana, sans-serif";

  createMesh(currentShape); //start on 1
  
  rotationAxis = new p5.Vector(1, 0, -1);
  rotationAxis.normalize();
  
  startTime = millis();
  
}
//************************************************* End Setup
  
//draw ***************************************************
function draw() { 
  background(18, 22, 28);

  // Draw the TV body
  drawTVFrame();

  // draw off screen or channel
  if (currentShape == 0) {
    drawOffScreen();
  } else {
    drawChannelScreen();
  }

  // Draw interface on top of all 3D content (3D is its own layer, so no depth test change needed).
  drawTVOverlay();
  
}
// *********************************************** End draw

// ===== Functions

// keypress ***************************************************
function keyPressed() {
   if (key >= '0' && key <= '4') {
     currentShape = key - '0';
    
    // Only build a mesh when the TV is on.
    if (currentShape != 0) {
      createMesh(currentShape);
      startTime = millis();
      finished = false;
    }
  }

  // channel switching with arrow keys (mimic buttons)
  if (keyCode == RIGHT_ARROW) {
    currentShape++;

    if (currentShape > 4) {
      currentShape = 0;
    }

    if (currentShape != 0) {
      createMesh(currentShape);
      startTime = millis();
      finished = false;
    }
  }

  if (keyCode == LEFT_ARROW) {
    currentShape--;

    if (currentShape < 0) {
      currentShape = 4;
    }

    if (currentShape != 0) {
      createMesh(currentShape);
      startTime = millis();
      finished = false;
    }
  }
}
// *********************************************** End keypress


// ==== Mesh Specific

// create Mesh *******************************
function createMesh(shapeType) {
  baseVertices.length = 0;
  currentVertices.length = 0;
  targetVertices.length = 0;
  normals.length = 0;
  
  trianglePoints = [];
  
  // select shape functions
  if (shapeType == 0) {
    return;
  }
  else if (shapeType == 1) {
    createCube(220, subdivisions);
  }
  else if (shapeType == 2) {
    createSphere(145, subdivisions * 2, subdivisions);
  }
  else if (shapeType == 3) {
   createPyramid(240, 260, subdivisions); 
  }
  else if (shapeType == 4) {
    createCone( 145, 270, subdivisions * 2, subdivisions);
  }
  
  jitterMask = new Array(baseVertices.length);
  
  for (let i = 0; i < baseVertices.length; i++) {
    let p = baseVertices[i];
    
    currentVertices.push(p.copy());
    
    let regionNoise = noise(
            p.x * 0.012 + 700,
            p.y * 0.012 + 800,
            p.z * 0.012 + 900);
  
    jitterMask[i] = constrain(map(regionNoise, 0.57, 0.75, 0, 1), 0, 1);
    
    targetVertices.push(makeMorphTarget(p, normals[i], i));

  }
}
// ************************************* end Create mesh

// draw mesh *************************************
function drawMesh() { //draws the triangle meshes for surface morphability
  pg3d.beginShape(TRIANGLES);
  
 for (let i = 0; i < trianglePoints.length; i +=3 ) {
    let triangleIndex = i/3;
    
    pg3d.fill(triangleColors[triangleIndex]);
    
    for (let j = 0; j < 3; j++) {
      let vertexIndex = trianglePoints[i+j];
      let p = currentVertices[vertexIndex];
      
      pg3d.vertex(p.x, p.y, p.z);
    }
  }
  
  
  pg3d.endShape();
  
}
//****************************************** end draw mesh

// mesh vertex ***********************************************
function addMeshVertex(point, normal) {
  baseVertices.push(point.copy());
  normals.push(normal.copy());
}


//********************************************** end mesh vertex

// ===== morphable objects

// cube ***************************************************
function createCube(size, surfaces) {
  let h = size/ 2.0;
  
  let indexList = [];
  
  // front (+Z)
  addCubeFace(
    new p5.Vector(-h, -h, h),
    new p5.Vector(size, 0, 0),
    new p5.Vector(0, size, 0),
    new p5.Vector(0, 0, 1),
    surfaces, indexList);
    
  // back (-Z)
  addCubeFace(
    new p5.Vector(h, -h, -h),
    new p5.Vector(-size, 0, 0),
    new p5.Vector(0, size, 0),
    new p5.Vector(0, 0, -1),
    surfaces, indexList);
    
  // left (-X)
  addCubeFace(
    new p5.Vector(-h, -h, -h),
    new p5.Vector(0, 0, size),
    new p5.Vector(0, size, 0),
    new p5.Vector(-1, 0, 0),
    surfaces, indexList);
  
  // right (+X)
  addCubeFace(
    new p5.Vector(h, -h, h),
    new p5.Vector(0, 0, -size),
    new p5.Vector(0, size, 0),
    new p5.Vector(1, 0, 0),
    surfaces, indexList);
  
  // top (-y)
  addCubeFace(
    new p5.Vector(-h, -h, -h),
    new p5.Vector(size, 0, 0),
    new p5.Vector(0, 0, size),
    new p5.Vector(0, -1, 0),
    surfaces, indexList);
  
  // bottom (+y)
  addCubeFace(
    new p5.Vector(-h, h, h),
    new p5.Vector(size, 0, 0),
    new p5.Vector(0, 0, -size),
    new p5.Vector(0, 1, 0),
    surfaces, indexList);
    
    trianglePoints = toIntArray(indexList);
    
    createTriangleColors();
    
}

// cube faces ======
function addCubeFace(origin, directionU, directionV,
  faceNormal, surfaces, indexList) {
   let startIndex = baseVertices.length;
   
   //Add vertices (surface +1 by surface+1)
   for (let y = 0; y <= surfaces; y++) {
     let v = y / float(surfaces);
     
     for (let x = 0; x <= surfaces; x++) {
       let u = x / float(surfaces);
       
       let point = new p5.Vector(
         origin.x + directionU.x * u + directionV.x * v,
         origin.y + directionU.y * u + directionV.y * v,
         origin.z + directionU.z * u + directionV.z * v );
    
       addMeshVertex(point, faceNormal);
     }
   }
   
   // each grid becomes two triangles
   for (let y = 0; y < surfaces; y++) {
     for (let x = 0; x < surfaces; x++) {
       let a = startIndex + y * (surfaces + 1) + x;
       let b = a + 1;
       let c = a + (surfaces + 1);
       let d = c + 1;
       
       indexList.push(a);
       indexList.push(c);
       indexList.push(b);

       indexList.push(b);
       indexList.push(c);
       indexList.push(d);
     }
   }
  }

// *********************************************** End cube



// sphere ***************************************************
function createSphere(radius, longitudeSurfaces, latitudeSurfaces) {
  let indexList = [];

  for (let lat = 0; lat <= latitudeSurfaces; lat++) {
    let latitude = map(lat, 0, latitudeSurfaces, -HALF_PI, HALF_PI);

    for (let lon = 0; lon <= longitudeSurfaces; lon++) {
      let longitude = map(lon, 0, longitudeSurfaces, 0, TWO_PI);

      let x = radius * cos(latitude) * cos(longitude);
      let y = radius * sin(latitude);
      let z = radius * cos(latitude) * sin(longitude);

      let point = new p5.Vector(x, y, z);

      let normal = point.copy();
      normal.normalize();

      addMeshVertex(point, normal);
    }
  }

  for (let lat = 0; lat < latitudeSurfaces; lat++) {
    for (let lon = 0; lon < longitudeSurfaces; lon++) {
      let a = lat * (longitudeSurfaces + 1) + lon;
      let b = a + 1;
      let c = (lat + 1) * (longitudeSurfaces + 1) + lon;
      let d = c + 1;

      indexList.push(a);
      indexList.push(c);
      indexList.push(b);

      indexList.push(b);
      indexList.push(c);
      indexList.push(d);
    }
  }

   trianglePoints = toIntArray(indexList);
    
    createTriangleColors();
}
// *********************************************** End sphere



// pyramid ***************************************************
function createPyramid(baseSize, heightValue, surfaces) {
 let indexList = [];

  let h = baseSize / 2.0;

  let top = new p5.Vector(0, -heightValue / 2.0, 0);

  let frontLeft = new p5.Vector(-h, heightValue / 2.0, h);
  let frontRight = new p5.Vector(h, heightValue / 2.0, h);
  let backRight = new p5.Vector(h, heightValue / 2.0, -h);
  let backLeft = new p5.Vector(-h, heightValue / 2.0, -h);

  addPyramidSide(top, frontLeft, frontRight, surfaces, indexList);
  addPyramidSide(top, frontRight, backRight, surfaces, indexList);
  addPyramidSide(top, backRight, backLeft, surfaces, indexList);
  addPyramidSide(top, backLeft, frontLeft, surfaces, indexList);

  // Bottom is a square mesh.
  addCubeFace(
    frontLeft,
    new p5.Vector(0, 0, -baseSize),
    new p5.Vector(baseSize, 0, 0),
    new p5.Vector(0, 1, 0),
    surfaces,
    indexList
  );

  trianglePoints = toIntArray(indexList);
    
  createTriangleColors();
}

function addPyramidSide(
  top,
  bottomLeft,
  bottomRight,
  surfaces,
  indexList
) {
  let startIndex = baseVertices.length;

  // The normal stays consistent across one flat pyramid side.
  let edge1 = p5.Vector.sub(bottomLeft, top);
  let edge2 = p5.Vector.sub(bottomRight, top);
  let faceNormal = edge1.cross(edge2);
  faceNormal.normalize();

  // Triangular grid of vertices.
  for (let row = 0; row <= surfaces; row++) {
    let t = row / float(surfaces);

    for (let col = 0; col <= row; col++) {
      let s = col / float(surfaces);

      let leftPoint = p5.Vector.lerp(top, bottomLeft, t);
      let rightPoint = p5.Vector.lerp(top, bottomRight, t);
      let point = p5.Vector.lerp(leftPoint, rightPoint, s);

      addMeshVertex(point, faceNormal);
    }
  }

  // Connect the triangular grid.
  for (let row = 0; row < surfaces; row++) {
    let rowStart = triangularIndex(row);
    let nextRowStart = triangularIndex(row + 1);

    for (let col = 0; col <= row; col++) {
      let a = startIndex + rowStart + col;
      let b = startIndex + nextRowStart + col;
      let c = startIndex + nextRowStart + col + 1;

      indexList.push(a);
      indexList.push(b);
      indexList.push(c);

      if (col < row) {
        let d = startIndex + rowStart + col + 1;

        indexList.push(a);
        indexList.push(c);
        indexList.push(d);
      }
    }
  }
}

function triangularIndex(row) {
  return row * (row + 1) / 2;
}


// *********************************************** End pyramid



// cone ***************************************************
function createCone(radius, heightValue, circleSurfaces, heightSteps) {
  let indexList = [];

  let startIndex = baseVertices.length;

  // Cone side surface.
  for (let y = 0; y <= heightSteps; y++) {
    let v = y / float(heightSteps);

    let currentRadius = radius * v;
    let currentY = -heightValue / 2.0 + heightValue * v;

    for (let x = 0; x <= circleSurfaces; x++) {
      let angle = map(x, 0, circleSurfaces, 0, TWO_PI);

      let px = cos(angle) * currentRadius;
      let pz = sin(angle) * currentRadius;

      let point = new p5.Vector(px, currentY, pz);

      // Normal for a cone side:
      // partly outward and partly upward.
      let normal = new p5.Vector(
        cos(angle),
        radius / heightValue,
        sin(angle)
      );

      normal.normalize();

      addMeshVertex(point, normal);
    }
  }

  // Connect cone side grid.
  for (let y = 0; y < heightSteps; y++) {
    for (let x = 0; x < circleSurfaces; x++) {
      let a = startIndex + y * (circleSurfaces + 1) + x;
      let b = a + 1;
      let c = startIndex + (y + 1) * (circleSurfaces + 1) + x;
      let d = c + 1;

      indexList.push(a);
      indexList.push(c);
      indexList.push(b);

      indexList.push(b);
      indexList.push(c);
      indexList.push(d);
    }
  }

  // Create the cone's bottom cap.
  let baseStart = baseVertices.length;

  for (let row = 0; row <= heightSteps; row++) {
    let r = row / float(heightSteps);

    for (let x = 0; x <= circleSurfaces; x++) {
      let angle = map(x, 0, circleSurfaces, 0, TWO_PI);

      let px = cos(angle) * radius * r;
      let pz = sin(angle) * radius * r;

      let point = new p5.Vector(
        px,
        heightValue / 2.0,
        pz
      );

      addMeshVertex(point, new p5.Vector(0, 1, 0));
    }
  }

  // Connect base in circular grid.
  for (let row = 0; row < heightSteps; row++) {
    for (let x = 0; x < circleSurfaces; x++) {
      let a = baseStart + row * (circleSurfaces + 1) + x;
      let b = a + 1;
      let c = baseStart + (row + 1) * (circleSurfaces + 1) + x;
      let d = c + 1;

      indexList.push(a);
      indexList.push(c);
      indexList.push(b);

      indexList.push(b);
      indexList.push(c);
      indexList.push(d);
    }
  }

 trianglePoints = toIntArray(indexList);
    
 createTriangleColors();
}
// *********************************************** End cone

// ====== Morphing

//make morph target ****************************************
function makeMorphTarget(base, normal, index) {

  // Larger-scale surface movement
  let largeNoise = noise(
    base.x * 0.006 + 100,
    base.y * 0.006 + 200,
    base.z * 0.006 + 300);

  // Smaller-scale distortion
  let detailNoise = noise(
    base.x * 0.035 + 500,
    base.y * 0.035 + 600,
    base.z * 0.035 + 700);

  // Motion through the face normal: inward/outward
  let normalDisplacement = map(largeNoise, 0, 1, -180, 220);

  // Fine-scale messier folds.
  let wrinkle = map(detailNoise, 0, 1, -60, 60);
  
  let tangent1 = p5.Vector.add(base, 
         p5.Vector.mult(normal,largeNoise));
  tangent1.normalize();

  let tangent2 = p5.Vector.add(base, 
         p5.Vector.mult(normal,detailNoise));
  tangent2.normalize();

  let result = base.copy();

  result.add(p5.Vector.mult(normal, normalDisplacement));
  result.add(p5.Vector.mult(tangent1, wrinkle));
  result.add(p5.Vector.mult(tangent2, normalDisplacement));
  result.add(p5.Vector.mult(normal, wrinkle));

  ////some regions get get extreme jitter
  let localJitter = jitterMask[index] * 75;

  let jitterPoint = new p5.Vector(
    random(-localJitter, localJitter),
    random(-localJitter, localJitter),
    random(-localJitter, localJitter)
  );
  
  let tangentPoints = new p5.Vector(
  tangent1.x + tangent2.x,
  tangent1.y + tangent2.y,
  tangent1.z + tangent2.z);
  
  result.add(p5.Vector.lerp(tangentPoints, jitterPoint, jitterMask[index]));

  return result;
}
//**********************************************End make morph target


//updateMorph ********************************************
function updateMorph() {
  let elapsed = millis() - startTime;
  
  if (elapsed >= duration) {
    finished = true;
    return;
  }

  let rawProgress = elapsed / morphDuration;

  // Smoothstep easing:
  // starts slowly, speeds up, then settles gently.
  let progress = rawProgress * rawProgress * (3 - 2 * rawProgress);

  for (let i = 0; i < currentVertices.length; i++) {
    let position = p5.Vector.lerp(
            baseVertices[i],
            targetVertices[i],
            progress);
            
    currentVertices[i].set(position);
  }
}
//****************************************** end Morph


// ===== other functions

// array ***************************************************
//created own toIntArray function because the JSON specific one
//will crash the computer and take too much memory
function toIntArray(values) {
 let result = new Array(values.length);
 
 for (let i = 0; i < values.length; i++) {
   result[i] = values[i];
 }
 return result;
}
// *********************************************** End array

//color creation********************************************
function createTriangleColors() {
  let triangleCount = trianglePoints.length / 3;
  
  triangleColors = new Array(triangleCount);
  
  colorMode(HSB, 360, 100, 100, 255);
  
  for (let t = 0; t < triangleCount; t++) {
    let hue = random(170, 260);
    let saturation = random(55,95);
    let brightness = random(60, 100);
    
    triangleColors[t] = color(hue, saturation, brightness, 255);
  }
  
  colorMode(RGB, 255);
  
}
//*******************************************end color creation

// ==== Interfaces

// TV frame *************************************
// Draws the main early-2000s CRT TV body.
function drawTVFrame() {
  noStroke();

  // Shadow behind television.
  fill(0, 0, 0, 110);
  rect(tvX + 16, tvY + 18, tvW, tvH, 34);

  // Outer dark plastic body.
  fill(45, 51, 63);
  rect(tvX, tvY, tvW, tvH, 34);

  // Lighter upper-left plastic highlight.
  fill(84, 94, 110);
  rect(tvX + 11, tvY + 11, tvW - 22, tvH - 22, 28);

  // Main darker front panel.
  fill(34, 39, 49);
  rect(tvX + 26, tvY + 26, tvW - 52, tvH - 52, 21);

  // Screen bezel.
  fill(10, 13, 18);
  rect(screenX - 15, screenY - 15, screenW + 30, screenH + 30, 17);

  // Curved black CRT screen.
  fill(4, 8, 12);
  rect(screenX, screenY, screenW, screenH, 12);

  // Right-side control panel.
  fill(24, 29, 37);
  rect(controlX, controlY, controlW, controlH, 15);

  // Speaker holes.
  for (let y = controlY + 35; y < controlY + 180; y += 15) {
    for (let x = controlX + 18; x < controlX + controlW - 15; x += 14) {
      fill(8, 11, 15);
      ellipse(x, y, 5, 5);
    }
  }

  // Decorative divider line.
  stroke(90, 105, 120);
  strokeWeight(1);
  line(controlX + 12, controlY + 205, controlX + controlW - 12, controlY + 205);

  // Channel buttons.
  for (let i = 0; i <= 4; i++) {
    let buttonY = controlY + 245 + i * 52;

    if (i == currentShape) {
      fill(50, 165, 255);
    } else {
      fill(68, 77, 91);
    }

    rect(controlX + 16, buttonY, controlW - 32, 36, 7);

    fill(14, 18, 25, 100);
    rect(controlX + 19, buttonY + 3, controlW - 38, 30, 5);
  }

  // Power LED.
  if (currentShape == 0) {
    fill(110, 20, 25);
  } else {
    fill(30, 235, 105);
  }

  ellipse(controlX + controlW / 2, controlY + controlH - 40, 13, 13);

  // Small TV feet.
  fill(18, 21, 27);
  rect(tvX + 110, tvY + tvH - 5, 115, 26, 8);
  rect(tvX + tvW - 265, tvY + tvH - 5, 115, 26, 8);
}
//***************************************** end TV Frame

//draw channel screen *************************************
function drawChannelScreen() {
  // The 3D mesh is drawn in its own layer (pg3d), so it can't cover the TV labels.
  pg3d.clear();
  pg3d.push();

  // The layer's center is already the center of the TV screen.

  //scale
  pg3d.scale(0.85);

  // rotation
  rotationAngle += rotationSpeed;
  pg3d.rotate(rotationAngle, rotationAxis);

  pg3d.noLights();
  pg3d.lights();
  pg3d.ambientLight(65, 65, 75);
  pg3d.directionalLight(220, 230, 255, -0.5, -0.7, -1);

  pg3d.stroke(230, 240, 255);
  pg3d.strokeWeight(0.8);

  updateMorph();
  drawMesh();

  pg3d.pop();

  // place the 3D layer on the TV screen
  image(pg3d, screenX, screenY);

  // CRT glass tint over the 3D image.
  noStroke();
  fill(15, 85, 125, 28);
  rect(screenX, screenY, screenW, screenH, 12);

  // Screen reflection.
  fill(255, 255, 255, 18);
  quad(
    screenX + 30, screenY + 25,
    screenX + 280, screenY + 25,
    screenX + 145, screenY + 115,
    screenX + 30, screenY + 115);
}
//***********************************************end channel screen

// off screen **************************************************
function drawOffScreen() {
  noStroke();

  // Very dark CRT-like screen.
  fill(2, 5, 8);
  rect(screenX, screenY, screenW, screenH, 12);

  // A faint center glow to mimic recently powered-off CRT.
  for (let r = 120; r > 0; r -= 8) {
    let alpha = map(r, 120, 0, 0, 35);
    fill(40, 95, 130, alpha);
    ellipse(
      screenX + screenW / 2,
      screenY + screenH / 2,
      r * 2.8,
      r
    );
  }

  // static flicker.
  if (frameCount % 8 == 0) {
    staticAmount = random(5, 15);
  }

  stroke(70, 100, 115, staticAmount);
  strokeWeight(1);

  for (let i = 0; i < 30; i++) {
    let y = random(screenY, screenY + screenH);
    line(screenX + 8, y, screenX + screenW - 8, y);
  }

  noStroke();
}
// ***************************************************end off screen

// Overlay/instructions ********************************************
function drawTVOverlay() {
  // Upper-left program title.
  noStroke();
  fill(5, 10, 16, 210);
  rect(screenX + 20, screenY + 20, 300, 62, 9);

  textAlign(LEFT, CENTER);

  textFont(tvFont, 18); textStyle(BOLD);
  fill(180, 220, 245);
  text("MORPHVISION 2005", screenX + 38, screenY + 43);


  // Upper-right channel readout.
  fill(5, 10, 16, 215);
  rect(screenX + screenW - 180, screenY + 20, 150, 62, 9);

  textAlign(CENTER, CENTER);

  textFont(tvFont, 18); textStyle(BOLD);
  fill(65, 255, 180);
  text(
    "CH " + currentShape,
    screenX + screenW - 105,
    screenY + 42
  );

  textFont(tvSmallFont, 13); textStyle(NORMAL);
  fill(205, 255, 230);
  text(
    channelNames[currentShape],
    screenX + screenW - 105,
    screenY + 64
  );

  // Actual labels inside the right-side channel buttons.
  textFont(tvSmallFont, 13); textStyle(NORMAL);
  textAlign(CENTER, CENTER);

  for (let i = 0; i <= 4; i++) {
    let buttonY = controlY + 263 + i * 52;

    if (i == currentShape) {
      fill(80, 220, 255);
    } else {
      fill(205, 215, 225);
    }

    text(
      i,
      controlX + controlW / 2,
      buttonY
    );
  }

  // Bottom guide panel.
  fill(10, 15, 23, 220);
  rect(guideX, guideY, guideW, guideH, 12);

  textAlign(LEFT, TOP);

  textFont(tvFont, 18); textStyle(BOLD);
  fill(140, 210, 255);
  text("REMOTE GUIDE", guideX + 25, guideY + 15);

  textFont(tvSmallFont, 13); textStyle(NORMAL);
  fill(220, 230, 240);
  text(
    "0: OFF     1: CUBE     2: SPHERE     3: PYRAMID     4: CONE",
    guideX + 25,
    guideY + 45
  );

  textAlign(RIGHT, TOP);
  fill(140, 170, 195);
  text(
    "LEFT / RIGHT ARROW: CHANGE CHANNEL",
    guideX + guideW - 25,
    guideY + 45
  );

  // Off-state status message centered on the complete 900 x 900 screen.
  if (currentShape == 0) {
    textAlign(CENTER, CENTER);

    textFont(tvFont, 18); textStyle(BOLD);
    fill(125, 175, 195);
    text(
      "NO SIGNAL",
      screenX + screenW / 2,
      screenY + screenH / 2 - 18
    );

    textFont(tvSmallFont, 13); textStyle(NORMAL);
    fill(90, 120, 140);
    text(
      "Press 1–4, or use the arrow keys to choose a channel",
      screenX + screenW / 2,
      screenY + screenH / 2 + 18
    );
  }

  textAlign(LEFT, BASELINE);
}
//*******************************************************end overlay