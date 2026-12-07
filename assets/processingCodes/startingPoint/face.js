function setup(){
  createCanvas(600,600);
  background(250);
  
}

function draw(){
  stroke(0);
  strokeWeight(1);
  //Back hair
  fill(68, 35, 0);
  triangle(300, 125, 100, 500, 500 , 500);
  
  
  // face base
  fill(242, 202, 114);
  ellipse(300, 300, 300, 350);
  
  //left eye
  fill(255,255,255);
  ellipse(225, 300, 70, 55);
  fill(20, 155, 55);
  ellipse(225, 300, 35, 55);
  noFill();
  strokeWeight(5);
  arc(225, 300, 76, 55, PI, TWO_PI);
  
  //hair
  strokeWeight(1);
  fill(68, 35, 0);
  circle(150, 150, 150);
  circle(450, 150, 150);
  arc(300, 250, 360, 255, PI-QUARTER_PI, TWO_PI);
  
  //right eye
  fill(255,255,255);
  ellipse(380, 300, 70, 55);
  fill(20, 155, 55);
  ellipse(380, 300, 35, 55);
  noFill();
  strokeWeight(5);
  arc(380, 300, 76, 55, PI, TWO_PI);
  strokeWeight(1);
  fill(0, 0, 0);
  triangle(390, 272, 430, 270, 420, 300); 
  
  //nose
  fill(138, 113, 60, 80);
  noStroke();
  triangle(300, 300, 320, 380, 280, 380); 

  
  //mouth
  fill(200, 47, 124, 80);
  ellipse(300, 420, 70, 35);
  stroke(0);
  strokeWeight(1);
  noFill();
  strokeWeight(5);
  arc(300, 405, 80, 35, 0, PI);
  
}