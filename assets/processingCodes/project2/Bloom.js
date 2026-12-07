// Variables **********************************************
const SPACE = 200; //grid

let patterns = [];

//used for initial arcs on a line
let arcSpacing = 35; //for arc roots

// colors (assigned in setup, because color() can't be called before p5 starts)
let WHITE; // for testing purposes
let BLACK;
let GREEN;
let RED;

//pattern repetition
let currentGenVines = 0;
let currentGenFlowers = 0;
let maxGens = 5;

//For flower 
const FLOWER_RADIUS = 105; //for an invisible circle to keep radial formation
const FLOWER_LAYER_GAP = 22; // distance between generations

// ********************************************* End Variables

//Setup **************************************************
function setup() {
  createCanvas(900, 900);

  WHITE = color(255);
  BLACK = color(0);
  GREEN = color(0, 255, 0, 40);
  RED = color(255, 0, 0, 90);

  background(BLACK);
  
  createVineRoots();
  createFlowers();
  
}
//************************************************* End Setup
  
//draw ***************************************************
function draw() {
  background(BLACK);
  
  drawGrid();  
  
  //growing
  if (keyIsPressed) {
    if (key == ' ' && currentGenVines != maxGens) {
      growVines();
      currentGenVines++;
    }}
    
    else if (mouseIsPressed && 
    currentGenVines > 0 && currentGenFlowers != maxGens+1) {
      bloomFlowers();
      currentGenFlowers++;
    }
  
  // Draw stored arcs (vines)
  for (let p of patterns) {
   if (!p.isFlower) {
     p.display();
   }
  }
  
  //draw flowers above the vines
  for (let p of patterns) {
   if (p.isFlower) {
     p.display();
   }
  }
  
}
// *********************************************** End draw

//Create Initial arcs ************************************
function createVineRoots(){
  // visit every vertical line
  for (let x = 100; x <= width; x += SPACE) {
    //from top to bottom
    for(let y = 0; y <= height; y += arcSpacing) {
     let startAngle = random(-HALF_PI, HALF_PI);
     //float startAngleLeft = random(HALF_PI, PI);
     //float startAngleRight = random(-HALF_PI, 0);
     patterns.push(new Pattern(x, random(y), startAngle, 0, GREEN));
     patterns.push(new Pattern(x, random(y), startAngle, 0, GREEN));
     patterns.push(new Pattern(x, y, startAngle, 0, GREEN));
     patterns.push(new Pattern(x, y, startAngle, 0, GREEN));
    }
  }
}

//create flower heads from a radial point, using the point interaction of the grid
function createFlowers() {
  let arcsPerFlower = 8;
  let rotationOffset = 0; //used for rotation
 
  //based on grid intersections
  for (let x = 100; x <= width; x += SPACE) {
    for (let y = 50; y <= height; y += SPACE) {
      
      //arcs starting points around point
      for (let i = 0; i < arcsPerFlower; i++) {
         let radialAngle = rotationOffset + i * TWO_PI / arcsPerFlower;
         
         patterns.push(new Pattern(x, y, radialAngle, 0, RED,
                       true, x , y, radialAngle));
      }
    }
  }
  
}
//*********************************** end Create initial arcs

//grow patterns********************************************
function growVines() {
  let children = [];
  
  for (let p of patterns) {
    //grow newest layer
    if (p.generation == currentGenVines) {
      //child one
      children.push(new Pattern(p.endX, p.endY, random(TWO_PI), currentGenVines + 1, GREEN));
      //child two
      children.push(new Pattern(p.endX, p.endY, random(TWO_PI), currentGenVines + 1, GREEN));  
    }
  }
  
  patterns = patterns.concat(children);
}

function bloomFlowers() {
  let children = [];
  
  for (let p of patterns) {
    //grow newest layer from flower only
    if (p.isFlower && p.generation == currentGenFlowers) {
       
       //distance of growth ring from flower center
       let distFromCent = dist(p.endX, p.endY, p.flowerX, p.flowerY);
       
       //prevents flowers from blooming too far
       if (distFromCent <= FLOWER_RADIUS) {
          let nextGen = p.generation + 1;
          let childStartX = p.endX;
          let childStartY = p.endY;
          
          //bending around the flower
          children.push(new Pattern(childStartX, childStartY, random(TWO_PI), 
          nextGen, RED, true, p.flowerX, p.flowerY, p.radialAngle));
          
          children.push(new Pattern(childStartX, childStartY, random(TWO_PI), 
          nextGen, RED, true, p.flowerX, p.flowerY, p.radialAngle));
       }
    }
  }
  
  patterns = patterns.concat(children);
}

//******************************************** end grow pattern

//draw grid *********************************************
function drawGrid() {
  stroke(50); // testing purposes
  strokeWeight(1);
  
  //grid set up
  for (let y = 50; y <= height; y +=SPACE) { //horizontal
    line(0, y, width, y);
  }
  for (let x = 100; x <= width; x+=SPACE) { //vertical
    //pointX.add(x);
    line(x, 0, x, height);
  }
  
}
//***************************************** End draw Grid


// Pattern Class ******************************************
class Pattern {
  // coordinates: startX, startY, endX, endY
  
  // direction: angle, arcStart, arcStop
  
  // patternColor
  
  // arc variables: arcCenterX, arcCenterY, arcDiameter
  
  // generation
  
  //for flower specifc one: isFlower, flowerX, flowerY, radialAngle
  
  //for vines (flower values default to false/0), for flowers (extended)
  constructor(newStartX, newStartY, newAngle, newGen, newColor, 
        newIsFlower = false, newFlowerX = 0, newFlowerY = 0, newRadialAngle = 0) {
    
    this.patternColor = newColor;
    
    // save parent connection
    this.startX = newStartX;
    this.startY = newStartY;
    
    this.angle = newAngle;
    this.generation = newGen;
    
    //added for flower
    this.isFlower = newIsFlower;
    this.flowerX = newFlowerX;
    this.flowerY = newFlowerY;
    this.radialAngle = newRadialAngle;
  
    //make the arcs
    this.arcDiameter = 30;
    
    let drawnRadius = this.arcDiameter / 2.0;
    
    this.arcStart = this.angle;
    this.arcStop = this.angle + HALF_PI; //stopping point of the arc
    
    //circle center near line endpoint (allows for end of line to meet arc))
    this.arcCenterX = this.startX - cos(this.arcStart) * drawnRadius;
    this.arcCenterY = this.startY - sin(this.arcStart) * drawnRadius;
    
    // starting point for new arcs are the ends
    this.endX = this.arcCenterX + cos(this.arcStop) * drawnRadius;
    this.endY = this.arcCenterY + sin(this.arcStop) * drawnRadius;
  }
  
  
  
  display() {
    stroke(this.patternColor);
    strokeWeight(1);
    noFill(); // only keep arc not quarter circle
    
    //make the arc
    arc(this.arcCenterX, this.arcCenterY, this.arcDiameter, this.arcDiameter, this.arcStart, this.arcStop);
  }
}
//********************************************* End Pattern Class