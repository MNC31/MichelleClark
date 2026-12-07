// Variables **********************************************
let doorway;
let hallway;
let topRightCircle;
let smallCircle1;
let smallCircle2;
let ghost;

let mouseInWindow = false; //starts off with mouse not in window

// ********************************************* End Variables

//Preload (images must finish loading before setup runs)
function preload() {
  doorway = loadImage("Doorway.jpeg");
  hallway = loadImage("Hallway.jpeg");
  ghost = loadImage("ghost2.png");
}

//Setup **************************************************
function setup() {
  let cnv = createCanvas(700, 1000);
  cnv.parent("sketch-holder");
  cnv.mouseOver(mouseEntered);
  cnv.mouseOut(mouseExited);
 
  //resize
  hallway.resize(0, 100);
  hallway = fadeEdges(hallway, 25);
  
  //fade doorway?
  doorway = fadeEdges(doorway, 65);
  
  //circles
  topRightCircle  = createCircle(450, 50);
  
  smallCircle1 = createCircle(100, 40);
  smallCircle2 = createCircle(150, 30);
  
  //ghost
  ghost.resize(0, 270);
  ghost = fadeEdges(ghost, 30);
  
}
//************************************************* End Setup
  
//draw ***************************************************
function draw() {
  background(0);
  
  //Base Image 
  tint(120);
  image(doorway,-10,-200); //start image up at -10, -200
  
  //hallway image
  tint(247, 207, 172); //change tint 
  image(hallway, 356, 371); //change location
  
  //reset tint for future images
  noTint();
  
  //input circles
  image(smallCircle1, 200, 800);
  image(smallCircle1, 270, 820);
  image(topRightCircle, 500, 0);
  
  //marks
  stroke(109, 88, 57);
  strokeWeight(3);
  line(300, 100, width, 100); // by the top
  line(400, 90, width, 90);
  strokeWeight(1);
  line(80, 850, 500, 850); // by the bottom
  line(200, 870, 650, 870); // 
  noStroke();
  
  
  //ghost
  
  
  if (mouseInWindow && (mouseX < 100 || mouseX > width-100)) {
    tint(255, 200);
    image(ghost, 330, 325);
  }
  

}
// *********************************************** End draw

//fade edges ************************************************
function fadeEdges(source, fade) {
  //create new image that holds alpha
  let faded = createImage(source.width, source.height);
  
  source.loadPixels();
  faded.loadPixels();
  
  let fadeSize = fade;
  
  //fade edges to create an effect
  for (let x = 0; x < source.width; x++){
    for (let y = 0; y < source.height; y++) {
      let loc = (x + y * source.width) * 4; //p5 stores 4 values per pixel: r, g, b, a
      
      //distance between edges
      let left = x; 
      let right = source.width - 1 - x;
      let top = y;
      let bottom = source.height - 1 - y;
      
      //nearest edge
      let nearestEdge = min(min(left, right), min(top, bottom));
      
      //transparency
      let alpha = map(nearestEdge, 0, fadeSize, 0, 255);
      alpha = constrain(alpha, 0, 255);
      
      //colors
      let r = source.pixels[loc];
      let g = source.pixels[loc + 1];
      let b = source.pixels[loc + 2];
      
      faded.pixels[loc] = r;
      faded.pixels[loc + 1] = g;
      faded.pixels[loc + 2] = b;
      faded.pixels[loc + 3] = alpha;
    }
  }
  
  faded.updatePixels();
  return faded;
}
//************************************************** End fade edges

//create circles ********************************************
function createCircle(diameter, fadeAmount) {
  let result = createImage(diameter, diameter);
  let circleColor = color(109, 88, 57);
  
  result.loadPixels();
  
  let radius = diameter / 2.0;
  let centerX = radius;
  let centerY = radius;
  
  for (let x = 0; x < diameter; x++) {
    for (let y = 0; y < diameter; y++) {
      let loc = (x + y * diameter) * 4;
      
      //pixel to circle center distance
      let d = dist(x, y, centerX, centerY);
      
      //alpha
      let alpha = map(d, radius - fadeAmount, radius, 255, 0);
      alpha = constrain(alpha, 0, 255);
      
      result.pixels[loc] = red(circleColor);
      result.pixels[loc + 1] = green(circleColor);
      result.pixels[loc + 2] = blue(circleColor);
      result.pixels[loc + 3] = alpha;
    }
  }
  result.updatePixels();
  return result;

}

// ************************************************** end create circles

//mouse tracker - concept help from Ai as previous tracking attempts did not work
function mouseEntered() {
  mouseInWindow = true;
}
    
function mouseExited() {
  mouseInWindow = false;
}