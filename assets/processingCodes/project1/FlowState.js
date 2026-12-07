//Variables
const WATER_DROPLETS = 2000; // amount of water droplets falling
let droplets = [];

let time = 0;

const NUM_CLUSTER = 3; //obstacle clusters to create
let obstacles = []; 


//setup
function setup() {
  let cnv = createCanvas(900, 1000);
  cnv.parent("sketch-holder");
  strokeCap(ROUND); //make the edge a droplet
  
  //create water droplets
  for (let i = 0; i < WATER_DROPLETS; i++) {
    droplets[i] = new WaterDrop();
  }
  
  //create obstacles
  for (let i = 0; i < NUM_CLUSTER; i++) {
   obstacles[i] = new ObstacleCluster(); 
  }
  
  //load text and text color
  fill(255, 255, 255);
  textFont("sans-serif");
  textSize(65);
  
}

//draw
function draw() {
  background(0);
  
  for (let cluster of obstacles) {
   cluster.update();
  }
  
  for (let drop of droplets) {
    drop.update();
    drop.display();
  }
  
  for (let cluster of obstacles) {
   cluster.display();
  }
  
  //text format text is above all
  fill(255);
  text("Never Break Your Flow", 90, 75);
  
  time += 0.01;
  
}


// Water drop class - Code Technique by Simple Particle System, extended by AI
class WaterDrop { //resuable water droplet
  // x, y: position
  // speed: speed of a water drop
  // len: the length of the droplet to make it seem closer or farther
  // alpha: to add layers to the droplets
  // thickness: droplet thickness
  // xVelocity: allows for sideways motion
  
  constructor() { // constructor
   this.reset(); //resets the droplet once off of screen 
   this.y = random(height);  
  }
  
  reset() { //resets a droplet's postion, size, look
    this.x = random(width);
    this.y = random(-100, -10);
    this.speed = random(8, 18);
    this.len = random(12, 36);
    this.alpha = random(65, 180);
    this.thickness = random(0.7, 1.5);
    this.xVelocity = 0;
  }
  
  update() { //waterdroplet change while on screen
    let totalPush = 0;
    
    //check droplet agaisnt each cluster
    for (let cluster of obstacles) {
     let distance = dist(this.x, this.y, cluster.x, cluster.y); //cluster center acts as circular object 
     let obstacleRadius = cluster.getFlowRadius(); //estimate radius of cluster
     let influenceRadius = obstacleRadius + 140; //a region for rain to curve
     
     if (distance < influenceRadius) {
      let strength = map(distance, influenceRadius, obstacleRadius, 0, 1); // 0 acts as edge of influence, 1 for obstacle
      
      strength = constrain(strength, 0, 1); //limit min and max
      
      //move drops left or right depending on where they are
      let side = this.x - cluster.x;
      
      //avoiding a zero division error
      if (abs(side) < 0.01) {
       side = random(-1, 1); 
      }
      
      let direction = side/abs(side); 
      
      totalPush += direction * strength * 0.55; //how much to push the water droplet
     }
    }
    
    //sideways movement
    this.xVelocity += totalPush;
    this.xVelocity *= 0.94;
    
    // falling continously
    this.x += this.xVelocity;
    this.y += this.speed;
    
    //reset droplet position if it moves off the screen
    if (this.y > height + this.len || this.x < - 50 || this.x > width + 50) {
      this.reset();
    }
    
  }
  
  display() {
    stroke(170, 210, 255, this.alpha);
    strokeWeight(this.thickness);
    line(this.x, this.y, this.x - 3, this.y - this.len);
  }

}

//Obstacle class
class ObstacleCluster {
  // x, y
  // shapeType: used to determine random shape to make as an obstacle
  
  //per shape cluster variables
  // shapeCount: num shapes in cluster
  // offsetX, offsetY: positioning for shape in cluster
  // shapeSize: random sizing per shape
  // rotations: random shape rotation
  
  //lifespan and fade for cluster
  // lifespan
  // fadeSpeed
  
  //constructor
  constructor() {
    this.reset();
  }

  
  reset() {  //cluster creation
    //cluster is within poster margin
    this.x = random(160, width - 160);
    this.y = random(200, height - 80); //top border is larger than the bottom border
    
    //cluster chooses one shape 
    this.shapeType = int(random(3));
    
    // number of shape within this cluster
    this.shapeCount = int(random(8, 20)); //enough for a cluster
    
    //details
    this.offsetX = new Array(this.shapeCount);
    this.offsetY = new Array(this.shapeCount);
    this.shapeSize = new Array(this.shapeCount);
    this.rotations = new Array(this.shapeCount);
    
    // creating the shape anchor points within a 10 pixel radius
    for (let i = 0; i < this.shapeCount; i++) {
     let angle = random(TWO_PI);
     let distance = random(0, 10);
     
     this.offsetX[i] = cos(angle) * distance;
     this.offsetY[i] = sin(angle) * distance;
      
     this.shapeSize[i] = random(100, 165);
     
     this.rotations[i] = angle;
    }
    
    this.lifespan = 200;
    this.fadeSpeed = random(0.35, 1.0);
  }
  
  update() {
   this.lifespan -= this.fadeSpeed; 
   
   //when lifespan is over, replace
   if (this.lifespan <= 0) {
     this.reset();
   }
  }
 
  getFlowRadius() {
   let largestSize = 0;
   
   for (let i = 0; i < this.shapeCount; i++) {
     largestSize = max(largestSize, this.shapeSize[i]); 
   }
   
   return largestSize * 0.55; //shapes are centered near x/y
   
  }
 
  display(){
   fill(75, 15, 15, 85);
   noStroke();
   
   //for shape
   for (let i = 0; i < this.shapeCount; i++) {
    let px = this.x + this.offsetX[i]; //actual screen position
    let py = this.y + this.offsetY[i]; //actual screen position
    let size = this.shapeSize[i];
    
    push(); //save position
    translate(px, py); //move shape to anchor point on screen
    
    // add rotation 
    if (this.shapeType == 1 || this.shapeType == 2) { //if rectangle or triangle
      rotate(this.rotations[i]);
    }
    
    //draw shape
    if (this.shapeType == 0) {
     this.drawCircle(i, size); 
    } else if  (this.shapeType == 1) {
     this.drawRectangle(size); 
    } else {
      this.drawTriangle(size);
    }
    
    pop();
    
   }  
  }
  
  // draw circle
  drawCircle(i, size) { //rotations not needed for circles
    //circles have more position variation
    let innerX = sin(i) * size * 0.25;
    let innerY = cos(i) * size * 0.25;
    
    circle(innerX, innerY, size);
  }
  
  //draw rectangle
  drawRectangle(size) {
    rectMode(CENTER); //redefine center
    rect(0, 0, size, size);
  }
  
  //draw triangle
  drawTriangle(size) {
   triangle( 0, -size * 0.65, 
             -size * 0.55, size * 0.45,
             size * 0.55, size * 0.45);
  }
}