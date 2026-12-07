//=================== VARIABLES =========================

//audios setup (p5.sound is loaded in index.html)
let backgroundMusic;
let addSound;
let eraseSound;
let pokeSound;
let blockedSound;
let burstSound;

//browsers only allow audio after the first click or key press
let musicStarted = false;

//separate 3D layer for the world (p5.js needs this to mix 2D interface and 3D)
let pg3d;

// World **********************
const WORLD_SIZE = 420;
const HALF_WORLD = WORLD_SIZE * 0.5;
const SKY_TOP = -220;
const SKY_PLACE_Y = -110;
const GROUND = 0;
const SKY = 1;

// Interface *****************
const PANEL_X = 910;
const MAP_X = 950;
const MAP_SIZE = 190;
const GROUND_MAP_Y = 160;
const SKY_MAP_Y = 450;

// hover abilities - used for mouse location ********************
let hoverTarget = new p5.Vector(0, 0, 0);
let hoveringGround = false;
let hoveringSky = false;

// camera view *********************
let cameraEye = new p5.Vector(570, -520, 650);
let cameraTarget = new p5.Vector(0, -42, 0);

// agents **********************
let life;
let death;

let simTime = 0;
let previousMillis = 0;

// forms created by agents ***************************
const PASSIVE = 0;
const PROACTIVE = 1;
const AGGRESSIVE = 2;

const MAX_FORMS = 90;

let forms = [];

// Player tools ***************
const TOOL_ADD = 1;
const TOOL_ERASE = 2;
const TOOL_POKE = 3;
let tool = TOOL_ADD;

//pressure ***************
let lifePressure = 0;
let deathPressure = 0;

// aggressive forms temporartily block erase ***************
let eraseBlockedTimer = 0;
//cool down of 5 seconds
let blockCooldownTimer = 0; //countdown
let blockCooldown = 5; //cooldown itself

//store last location clicked ******************
let selectedPoint = new p5.Vector(0, 0, 0);
let selectedLayer = GROUND;
let hasSelection = false;

// player feedback **********************
let notice = "Choose a tool, then click a map.";
let noticeTimer = 5;

//===============PRELOAD (sound files must load first)=============
function preload() {
  // Load music and sound effects
  backgroundMusic = loadSound("006_lifeWave2k.mp3");
  
  addSound = loadSound("pop.wav");
  eraseSound = loadSound("eraseWhoosh.wav");
  pokeSound = loadSound("agentGrunt.wav");
  blockedSound = loadSound("buzz.wav");
  burstSound = loadSound("NenadSimic - Muffled Distant Explosion.wav");
}

//===============SET UP=============================
function setup() {
  createCanvas(1180, 780);
  
  //3D layer, same size as the canvas
  pg3d = createGraphics(width, height, WEBGL);
  
  textFont("sans-serif"); //set font
  
  life = new Agent(true, -108, -58);
  death = new Agent(false, 112, 70);
  
  previousMillis = millis();
  
  //initial ground organsims
  for (let i = 0; i <10; i++) {
   let p = randomGroundPosition();
   forms.push(new Form(p, GROUND, PASSIVE, false));
  }
  
  //initial sky organisms
  for (let i = 0; i < 7; i++) {
   let p = randomSkyPosition();
   forms.push(new Form(p, SKY, PASSIVE, false));
  }
  
  previousMillis = millis();
  
  // Starting volumes
  backgroundMusic.setVolume(0.20);
  addSound.setVolume(0.55);
  eraseSound.setVolume(0.35);
  pokeSound.setVolume(0.55);
  blockedSound.setVolume(0.40);
  burstSound.setVolume(0.45);
  
  // The background track starts on the first click or key press (see startBackgroundMusic)
}

//starts the background track once the browser allows audio
function startBackgroundMusic() {
  if (musicStarted == true) {
    return;
  }
  
  userStartAudio();
  backgroundMusic.loop();
  musicStarted = true;
}

//===========DRAW=========================
function draw() {
  let now = millis();
  let dt = (now - previousMillis) / 1000.0;
  
  if (dt > 0.05) {
    dt = 0.05;
  }
  
  previousMillis = now;
  simTime += dt;
  
  updateMapHover();
  
  //when erase blocker ends, start cooldown timer
   if (eraseBlockedTimer > 0) {
    eraseBlockedTimer = eraseBlockedTimer - dt;

    if (eraseBlockedTimer <= 0) {
      eraseBlockedTimer = 0;
      blockCooldownTimer = blockCooldown;
    }
  } 
  else {
    blockCooldownTimer = blockCooldownTimer - dt;

    if (blockCooldownTimer < 0) {
      blockCooldownTimer = 0;
    }
  }
  
  noticeTimer = noticeTimer - dt;
  
  if (noticeTimer < 0) {
    noticeTimer = 0;
  }
  
  checkPhaseChanges();
  
  for (let form of forms) {
    form.update(dt); 
  }
  
  life.update(dt);
  death.update(dt);
  
  draw3DWorld();
  image(pg3d, 0, 0); //put the 3D layer on the canvas, interface goes on top
  draw2DInterface();
}


//   FUNCTIONS BELOW

//============Map hover===================

// update Map hover ****************************
function updateMapHover() {
 hoveringGround = mouseIsOverMap(GROUND);
 hoveringSky = mouseIsOverMap(SKY);
 
 if (hoveringGround) {
  hoverTarget = mapMouseToWorld(GROUND); 
 }
 
 if (hoveringSky) {
   hoverTarget = mapMouseToWorld(SKY);
 }
}
//***********************************End function

//Mouse over map**********************************
function mouseIsOverMap(layer){
 let mapY;
 
 if (layer == GROUND) {
   mapY = GROUND_MAP_Y;
 }
 else{
   mapY = SKY_MAP_Y;
 }
 
 if (mouseX >= MAP_X && mouseX <= MAP_X + MAP_SIZE &&
     mouseY >= mapY && mouseY <= mapY + MAP_SIZE) {
       
       return true;
 }
 
 return false;
 
}
//*************************************End function

// mouse to world location mapping ******************************
function mapMouseToWorld(layer) {
  let mapY;
  
  if (layer == GROUND) {
    mapY = GROUND_MAP_Y;
  }
  else {
    mapY = SKY_MAP_Y;
  }
  
  let u = (mouseX - MAP_X) / float(MAP_SIZE);
  let v = (mouseY - mapY) / float(MAP_SIZE);
  
  u = constrain(u, 0, 1);
  v = constrain(v, 0, 1);
  
  let x = lerp(-HALF_WORLD, HALF_WORLD, u);
  let z = lerp(-HALF_WORLD, HALF_WORLD, v);
  
  let y;
  
  if (layer == GROUND) {
    y = 0;
  }
  else {
    y = SKY_PLACE_Y;
  }
  
  return new p5.Vector(x, y, z);
  
}
//***************************************End Function

//===================== 3D WORLD ===================

// set world camera *****************************************
function setWorldCamera() {
  //centers world to left
  let worldCenterX = PANEL_X * 0.5;
  let screenCenterX = width * 0.5 - 120;
  
  //shifts left based on current dimesions
  let shiftX = screenCenterX - worldCenterX;
  
  pg3d.ortho(-width * 0.5 +shiftX, width * 0.5 + shiftX, 
        -height * 0.5, height * 0.5, 0, 3000);
  
  pg3d.camera(cameraEye.x, cameraEye.y, cameraEye.z,
          cameraTarget.x, cameraTarget.y, cameraTarget.z,
          0 , 1, 0);

}
//*******************************************End function

// drawing 3d world ****************************************
function draw3DWorld() {
  pg3d.background(13, 18, 30);
  
  setWorldCamera();
  
  pg3d.noLights(); //lights are reset every frame
  
  pg3d.ambientLight(125, 130, 142);
  
  pg3d.directionalLight(235, 220, 205, -0.5, -1, -0.4);
  
  drawHabitat();
  
  if (hoveringGround == true) {
    drawHoverMarker(hoverTarget, GROUND);
  }
  
  if (hoveringSky == true) {
    drawHoverMarker(hoverTarget, SKY);
  }
  
  for (let form of forms) {
    form.display();
  }
  
  //display the agents
  life.display();
  death.display();
  
}
//*******************************************End function

// draw habitat *********************************************
function drawHabitat() {
  let edge = HALF_WORLD;
  
  //cube below garden
  pg3d.push();
  pg3d.translate(0, 43, 0);
  pg3d.noStroke();
  pg3d.fill(41, 47, 59);
  pg3d.box(WORLD_SIZE + 14, 82, WORLD_SIZE + 14);
  pg3d.pop();
  
  //green ground surface
  pg3d.push();
  pg3d.translate(0, 0, 0);
  pg3d.noStroke();
  pg3d.fill(77, 106, 85);
  pg3d.box(WORLD_SIZE, 9, WORLD_SIZE);
  pg3d.pop();
  
  //rim around ground
  pg3d.stroke(213, 232, 191);
  pg3d.strokeWeight(3.3);
  
  pg3d.line(-edge, 0, -edge, edge, 0, -edge);
  pg3d.line(edge, 0, -edge, edge, 0, edge);
  pg3d.line(edge, 0, edge, -edge, 0, edge);
  pg3d.line(-edge, 0, edge, -edge, 0, -edge);
  
  //sky defining lines
  pg3d.stroke(140, 210, 224, 125);
  pg3d.strokeWeight(2);

  pg3d.line(-edge, 0, -edge, -edge, SKY_TOP, -edge);
  pg3d.line(edge, 0, -edge, edge, SKY_TOP, -edge);
  pg3d.line(edge, 0, edge, edge, SKY_TOP, edge);
  pg3d.line(-edge, 0, edge, -edge, SKY_TOP, edge);
  
  //top edge of sky 
  pg3d.stroke(153, 222, 231, 120);
  pg3d.strokeWeight(2.2);

  pg3d.line(-edge, SKY_TOP, -edge, edge, SKY_TOP, -edge);
  pg3d.line(edge, SKY_TOP, -edge, edge, SKY_TOP, edge);
  pg3d.line(edge, SKY_TOP, edge, -edge, SKY_TOP, edge);
  pg3d.line(-edge, SKY_TOP, edge, -edge, SKY_TOP, -edge);
  
  //height guidelines
  drawSkyGuide(-70, 38);
  drawSkyGuide(-140, 26);

  pg3d.noStroke();
}
//*******************************************End function

// sky guide ********************************************
function drawSkyGuide(y, alpha) {
 let edge = HALF_WORLD;

  pg3d.stroke(136, 211, 222, alpha);
  pg3d.strokeWeight(1);

  pg3d.line(-edge, y, -edge, edge, y, -edge);
  pg3d.line(edge, y, -edge, edge, y, edge);
  pg3d.line(edge, y, edge, -edge, y, edge);
  pg3d.line(-edge, y, edge, -edge, y, -edge);
}
//*********************************************End function

// hover marker *****************************************
function drawHoverMarker(point, layer) {
  pg3d.push();

  if (layer == GROUND) {
    pg3d.translate(point.x, -10, point.z);

    pg3d.rotateX(HALF_PI);

    pg3d.noFill();
    pg3d.stroke(255, 245, 177, 245);
    pg3d.strokeWeight(2);

    pg3d.ellipse(0, 0, 22, 22);

    pg3d.stroke(255, 245, 177, 150);
    pg3d.strokeWeight(1.2);

    pg3d.line(-14, 0, 14, 0);
    pg3d.line(0, -14, 0, 14);

  } else {
    pg3d.translate(point.x, point.y, point.z);

    pg3d.rotateX(HALF_PI);

    pg3d.noFill();
    pg3d.stroke(128, 234, 250, 245);
    pg3d.strokeWeight(2);

    pg3d.ellipse(0, 0, 22, 22);

    // Blue line showing position for sky
    pg3d.stroke(128, 234, 250, 135);
    pg3d.strokeWeight(1.2);

    pg3d.line(0, 0, 0, 0, -point.y, 0);
  }

  pg3d.pop();
}
//****************************************End Function

//===================== 2D INTERFACE ===================

//draw interface **************************************
function draw2DInterface() {
  //(3D is its own layer, so no depth or camera resets are needed here)
  
  //panel to right
  noStroke();
  fill(8, 12, 21, 235);
  rect(PANEL_X, 0, width - PANEL_X, height);

  // Left panel information
  noStroke();
  fill(8, 12, 21, 225);
  rect(18, 18, 305, 200, 12);
  
  fill(240);
  textSize(19);
  text("TINY WORLD", 34, 47);
  
  // insert more text here
  textSize(14);
  fill(200);
  
  text("Presence: " +
    nf(worldPresence() * 100, 0, 1) +
    "%  / target 50%", 34, 65);
    
  text("Ground forms: " + countForms(GROUND), 34, 80);

  text("Sky forms: " + countForms(SKY), 34, 95);

  text("Life (green) creates. Death (purple) removes.", 34, 115);
  
  //pressure indicators (phase based) ------------
  let lifePhaseName = "";

  if (life.phase == 0) {
    lifePhaseName = "Passive creation";
  } else if (life.phase == 1) {
    lifePhaseName = "Evasive creation";
  } else {
    lifePhaseName = "Aggressive creation";
  }
  
  let deathPhaseName = "";
  
  if (death.phase == 0) {
    deathPhaseName = "Selective removal";
  } else if (death.phase == 1) {
    deathPhaseName = "Indiscriminate removal";
  } else {
    deathPhaseName = "Burst destruction";
  }
  
  
  // Life indicator
  noStroke();
  fill(84, 237, 153);
  rect(34, 135, 12, 12, 3);
  
  textSize(13);
  fill(164, 255, 205);
  text("Life phase", 54, 146);
  
  fill(220);
  text(lifePhaseName, 54, 166);
  
  
  // Death indicator
  noStroke();
  fill(182, 111, 225);
  rect(34, 179, 12, 12, 3);
  
  fill(232, 190, 246);
  text("Death phase", 54, 190);
  
  fill(220);
  text(deathPhaseName, 54, 210);
  
  // Right panel heading
  fill(239);
  textSize(16);
  text("INTERACTION MAPS", MAP_X, 36);

  textSize(13);
  fill(178);
  text("Move over a map to see position \nForms and Agents are on the map", MAP_X, 55);

  drawMap(GROUND);
  drawMap(SKY);
  
  drawToolFeedback();
}
//*****************************************End Function

//drawMaps *******************************************
function drawMap(layer) { //draws ground and/or sky 
  let mapY;

  if (layer == GROUND) {
    mapY = GROUND_MAP_Y;
  } else {
    mapY = SKY_MAP_Y;
  }

  let isGround;

  if (layer == GROUND) {
    isGround = true;
  } else {
    isGround = false;
  }

  let mapHovered = false;

  if (layer == GROUND && hoveringGround == true) {
    mapHovered = true;
  }

  if (layer == SKY && hoveringSky == true) {
    mapHovered = true;
  }

  // Map label
  if (isGround == true) {
    fill(183, 230, 181);
    textSize(14);
    text("GROUND MAP", MAP_X, mapY - 13);
  } else {
    fill(165, 228, 238);
    textSize(14);
    text("SKY MAP", MAP_X, mapY - 13);
  }

  // Map background
  noStroke();

  if (isGround == true) {
    fill(43, 73, 54);
  } else {
    fill(29, 58, 70);
  }

  rect(MAP_X, mapY, MAP_SIZE, MAP_SIZE, 6);

  // Internal map guidelines
  stroke(255, 255, 255, 30);
  strokeWeight(1);

  for (let i = 1; i < 4; i++) {
    let p = i * MAP_SIZE / 4.0;

    line(MAP_X + p, mapY, MAP_X + p, mapY + MAP_SIZE);
    line(MAP_X, mapY + p, MAP_X + MAP_SIZE, mapY + p);
  }
  
  //organisms forms on map
  for (let form of forms) {
    if (form.layer != layer) {
      continue;
    }
    
    let px = map(form.pos.x, -HALF_WORLD, HALF_WORLD, MAP_X, MAP_X + MAP_SIZE);
    
    let py = map(form.pos.z, -HALF_WORLD, HALF_WORLD, mapY, mapY + MAP_SIZE);
    
    if (form.playerMade == true) {
      fill(255, 191, 100);
    }
    else if (form.behavior == AGGRESSIVE) {
      fill(246, 130, 171);
    }
    else if (form.behavior == PROACTIVE) {
      fill(112, 234, 211);
    }
    else if (form.layer == GROUND) {
      fill(196, 232, 177);
    } 
    else {
      fill(179, 232, 224);
    }

    noStroke();
    ellipse(px, py, 5.3, 5.3);
  }
  
  //agents on map
  if (layer == GROUND) {
   drawAgentDot(life, mapY, color (121, 250, 172));
   drawAgentDot(death, mapY, color(226, 158, 243));
  }

  // Live map crosshair - for hovering
  if (mapHovered == true) {
    let px = map(hoverTarget.x, -HALF_WORLD, HALF_WORLD, MAP_X, MAP_X + MAP_SIZE);

    let py = map(hoverTarget.z, -HALF_WORLD, HALF_WORLD, mapY, mapY + MAP_SIZE);

    noFill();
    stroke(255, 255, 255, 230);
    strokeWeight(1.5);

    ellipse(px, py, 11, 11);
    line(px - 8, py, px + 8, py);
    line(px, py - 8, px, py + 8);
  }

  // Map border
  noFill();

  if (mapHovered == true) {
    stroke(255, 237, 168);
    strokeWeight(2.6);
  } 
  else {
    stroke(110, 138, 146);
    strokeWeight(1.2);
  }

  rect(MAP_X, mapY, MAP_SIZE, MAP_SIZE, 6);

  // explains map coordinates 
  fill(172);
  textSize(9);

  text("-X", MAP_X + 3, mapY + MAP_SIZE + 13);
  text("+X", MAP_X + MAP_SIZE - 16, mapY + MAP_SIZE + 13);

  text("-Z", MAP_X - 19, mapY + 10);
  text("+Z", MAP_X - 19, mapY + MAP_SIZE - 3);
}
//********************************************End Function

//**************for agents on the map *******
//draw agent dot *************************************
function drawAgentDot(agent, mapY, c) {
 let px = map(agent.pos.x, -HALF_WORLD, HALF_WORLD, MAP_X, MAP_X + MAP_SIZE);
 let py = map(agent.pos.z, -HALF_WORLD, HALF_WORLD, mapY, mapY + MAP_SIZE);
 
 fill(c);
 stroke(8, 12, 21);
 strokeWeight(1.2);

 ellipse(px, py, 10, 10);

 noStroke();
}
//*****************************************end function


// ===================== AGENTS ==========================

// agent class *********************************
class Agent {
  // isLife, pos, goal
  // goalTimer, actionTimer
  
  //player poke interrupts agent: stunTimer
  
  //permanent behavioral phase: phase
  
  //death bursts timing and visible effect: burstCooldown, burstFlash
  
  //constructor *************************
  constructor(lifeType, x, z) {
   this.goalTimer = 0;
   this.actionTimer = 0;
   this.stunTimer = 0;
   this.phase = 0;
   this.burstCooldown = 0;
   this.burstFlash = 0;
   
   this.isLife = lifeType;
   
   this.pos = new p5.Vector(x, 0, z);
   this.goal = this.pos.copy();
   
   this.chooseNewGoal();
  }
  //****************************************
  
  // update ********************************
  update(dt) {
    this.burstCooldown = this.burstCooldown - dt;
    this.burstFlash = this.burstFlash - dt;
    
    if (this.burstFlash < 0) {
      this.burstFlash = 0;
    }

    if (this.stunTimer > 0) {
      this.stunTimer = this.stunTimer - dt;
      return;
    }
    
    this.goalTimer = this.goalTimer - dt;
    
    if (this.goalTimer <= 0 || dist(this.pos.x, this.pos.z, this.goal.x, this.goal.z) < 10) {
      this.chooseNewGoal();
    }
    
    let direction = p5.Vector.sub(this.goal, this.pos);
    direction.y = 0;
    
    if (direction.mag() > 0.01) {
      direction.normalize();
      
      let speed;
      
      if (this.isLife == true) {
        speed = 25;
      }
      else {
        speed = 29;
      }
      
      direction.mult(speed * dt);
      this.pos.add(direction);
    }
    
    keepInsideWorld(this.pos);
    
    this.actionTimer = this.actionTimer - dt;
    
    if (this.isLife == true) {
      let interval = map(worldPresence(), 0.25, 0.75, 0.75, 3.35);
      
      interval = constrain(interval, 0.75, 3.35);
      
      if (this.actionTimer <= 0) {
        this.createForm();
        this.actionTimer = interval;
      }
    }
    else {
      let interval = map(worldPresence(), 0.25, 0.75, 3.35, 0.82);
      
      interval = constrain(interval, 0.82, 3.25);
      
      if (this.actionTimer <= 0) {
        this.destroyForm();
        this.actionTimer = interval;
      }
      
     if (this.phase >= 2 && this.burstCooldown <= 0) {
        let density = localDensity(this.pos.x, this.pos.z, 75);
  
        if (density >= 0.3) {
          this.destructionBurst();
  
          this.burstCooldown = map(
            density,
            0.3, 1.0,
            12, 4
          );
  
          this.burstCooldown = constrain(this.burstCooldown, 4, 12);
        } 
        else {
          this.burstCooldown = 1;
        }
     }
   }
  }
  //***************************************
  
  //new goal ******************************
  chooseNewGoal() {
   this.goal = randomGroundPosition();
   
   if (this.isLife == false && this.phase >= 1) {
     this.goalTimer = random(0.5, 1.3);
   }
   else {
     this.goalTimer = random(1.2, 3.1);
   }
  }
  //****************************************
  
  //display**********************************
  display() {
    pg3d.push();
    
    //both agents float above the ground a little
    pg3d.translate(this.pos.x, -24, this.pos.z);
    
    pg3d.noStroke();

    if (this.isLife == true) {
      pg3d.fill(84, 237, 153, 72);
      pg3d.sphere(24);

      pg3d.fill(164, 255, 205);
      pg3d.sphere(11);

      pg3d.stroke(140, 252, 173, 180);
      pg3d.strokeWeight(2);

      for (let i = 0; i < 3; i++) {
        let a = TWO_PI * i / 3 + simTime * 0.75;
        pg3d.point(cos(a) * 26, sin(a * 1.4) * 10, sin(a) * 26);
      }
    }
    else {
      pg3d.fill(182, 111, 225, 72);
      pg3d.sphere(25);

      pg3d.fill(232, 190, 246);
      pg3d.sphere(10);

      pg3d.stroke(232, 177, 246, 180);
      pg3d.strokeWeight(2);

      for (let i = 0; i < 3; i++) {
        let a = TWO_PI * i / 3 - simTime * 0.65;
        pg3d.point(cos(a) * 26, sin(a * 1.35) * 10, sin(a) * 26);
      }
    }
    
    pg3d.pop();
    
    if (this.isLife == false && this.burstFlash > 0) {
      pg3d.push();
      pg3d.translate(this.pos.x, -8, this.pos.z);
      pg3d.rotateX(HALF_PI);

      pg3d.noFill();
      pg3d.stroke(255, 135, 195, 220);
      pg3d.strokeWeight(3);
      pg3d.ellipse(0, 0, 150, 150);

      pg3d.pop();
    }
  }
  //*****************************************

  // *************Agent functions ***************************
  //create forms *******************************
  createForm() {
    if (forms.length >= MAX_FORMS) {
      return;
    }
    
    let layer = GROUND;
    let behavior = PASSIVE;
    
    let skyChance = 0.18;
    
    if (this.phase == 1) {
      skyChance = 0.35;
    }
    
    if (this.phase >= 2) {
      skyChance = 0.45;
    }
    
    if (random(1) < skyChance) {
      layer = SKY;
    }

    let p; 
    
    if (layer == GROUND) {
      p = findOpenGroundSpot(this.pos.x, this.pos.z, 58);

      if (p == null) {
        return;
      }
    }
    else {
      let x = this.pos.x + random(-58, 58);
      let z = this.pos.z + random(-58, 58);
      let y = random(-150, -55);

      p = new p5.Vector(x, y, z);
      keepInsideWorld(p);
    }
    
    if (this.phase == 1) {
      if (random(1) < 0.65) {
        behavior = PROACTIVE;
      }
    }

    if (this.phase >= 2) {
      let roll = random(1);

      if (roll < 0.25) {
        behavior = PASSIVE;

      } else if (roll < 0.65) {
        behavior = PROACTIVE;

      } else {
        behavior = AGGRESSIVE;
      }
    }
    
    forms.push(new Form(p, layer, behavior, false));
  }
  //********************************************
  
  //destroy forms*******************************
  destroyForm() {
    let selected = -1;
    let bestScore = -9999;
    
    let obstacleFound = false;
    let closestObstacle = 40;

    for (let i = 0; i < forms.length; i++) {
      let form = forms[i];
      
      if (form.playerMade == false && form.behavior == AGGRESSIVE) {
    
        let distance = dist(this.pos.x, this.pos.z, form.pos.x, form.pos.z);
       
        if (distance < closestObstacle) {
          closestObstacle = distance;
          selected = i;
          obstacleFound = true;
        }
      }
    }
    
    if (obstacleFound == true) {
      this.removeFormByDeath(selected);
      return;
    }
    
    let range = 45;
    
    if (this.phase >= 1) {
      range = 60;
    }
    
    for (let i = 0; i < forms.length; i++) {
      let form = forms[i];
      
      let distance = dist(this.pos.x, this.pos.z, form.pos.x, form.pos.z);
      
      if (distance <= range) {
        let oldEnough = false;
        
        if (this.phase == 0) {
          //initially only removes older forms
          if (form.age >= 7) {
            oldEnough = true;
          }
        }
        else {
            oldEnough = true;
        }
          
        if (oldEnough == true) {
          let score = form.age; //score here is age
          
          if (this.phase >= 1) {
            score = random(0, 10);
          }
          
          if (score > bestScore) {
            bestScore = score;
            selected = i;
          }
        }
      }
    }
   
    if (selected >= 0) {
      this.removeFormByDeath(selected);
    }
  }
  //********************************************
  
  //Remove by death ******************************
  removeFormByDeath(selected) { //removing younger life forms can increase pressure on life
    let form = forms[selected];

    if (form.playerMade == false && form.age < 7) {
      lifePressure = lifePressure + 0.02;
      lifePressure = constrain(lifePressure, 0, 1);
    }

    forms.splice(selected, 1);
  }
  //**********************************************
  
  //destruction burst *****************************
  destructionBurst() { // removes ground and life forms within radius
    for (let i = forms.length - 1; i >= 0; i--) {
      let form = forms[i];

      let distance = dist(this.pos.x, this.pos.z, form.pos.x, form.pos.z);

      if (distance <= 75) {
        if (form.playerMade == false) {
          lifePressure = lifePressure + 0.012;
          lifePressure = constrain(lifePressure, 0, 1);
        }

        forms.splice(i, 1);
      }
    }

    this.burstFlash = 0.7;
    burstSound.play();
    announce("Death destroyed an area in a burst.");
  }
  //***********************************************
  
  //player interruption (poke) ********************
  poke(point) {
    this.stunTimer = 1.2;
    this.actionTimer = 1.5;

    let away = p5.Vector.sub(this.pos, point);
    away.y = 0;

    if (away.mag() < 0.01) {
      away.set(random(-1, 1), 0, random(-1, 1));
    }

    away.normalize();
    away.mult(30);

    this.pos.add(away);
    keepInsideWorld(this.pos);

    this.chooseNewGoal();

    if (this.isLife == true) {
      lifePressure = lifePressure + 0.13;
      lifePressure = constrain(lifePressure, 0, 1);
    } 
    else {
      deathPressure = deathPressure + 0.13;
      deathPressure = constrain(deathPressure, 0, 1);
    }
  }
  //***********************************************
  
  
}
//*****************************************End class

//=================FORM CLASS=========================
class Form {
  // variables: pos, velocity, layer, behavior, playerMade, age, seed, bodyScale, branches, homeY
  
  //constructor ***************
  constructor(start, layerInput, behaviorInput, playerInput) {
    this.age = 0;
    
    this.pos = start.copy();
    this.velocity = new p5.Vector();
    this.layer = layerInput;
    this.behavior = behaviorInput;
    this.playerMade = playerInput;
    
    this.seed = random(10000);
    this.bodyScale = random(0.82, 1.18);
    this.branches = int(random(4, 8));
    this.homeY = this.pos.y;
  }
  
  //Form update*******************************
  update(dt) {
    this.age = this.age + dt;
    
    if(this.playerMade == true) { //stationary and uniform
      return;
    }
    
    if (this.layer == SKY) {
      this.pos.y = this.homeY + sin(simTime * 1.4 + this.seed) * 5;
      this.pos.y = constrain(this.pos.y, -175, -35);
    }
    
    if (this.behavior == PASSIVE) {
      return;
    }
    
    let desired = new p5.Vector();
    let playerNearby = false;

    if (playerOverLayer(this.layer) == true) {
      let distance = dist(this.pos.x, this.pos.z, hoverTarget.x, hoverTarget.z);

      if (distance < 100) {
        playerNearby = true;
      }
    }
    
    if (this.behavior == PROACTIVE) {
      let deathDistance = dist(this.pos.x, this.pos.z, death.pos.x, death.pos.z);

      if (deathDistance < 100) {
        let away = p5.Vector.sub(this.pos, death.pos);
        away.y = 0;
        away.normalize();

        desired.add(away);
      }

      if (playerNearby == true) {
        let away = p5.Vector.sub(this.pos, hoverTarget);
        away.y = 0;
        away.normalize();

        desired.add(away);
      }
    }
    else if (this.behavior == AGGRESSIVE) {
      if (playerNearby == true) {
        desired = p5.Vector.sub(hoverTarget, this.pos);

      } 
      else {
        desired = p5.Vector.sub(death.pos, this.pos);
      }

      desired.y = 0;
    }

    if (desired.mag() > 0.01) {
      desired.normalize();
      desired.mult(22);
    }
    
    let smoothing = constrain(dt *5, 0, 1);
    
    this.velocity.x = lerp(this.velocity.x, desired.x, smoothing);
    this.velocity.z = lerp(this.velocity.z, desired.z, smoothing);

    this.pos.x = this.pos.x + this.velocity.x * dt;
    this.pos.z = this.pos.z + this.velocity.z * dt;

    keepInsideWorld(this.pos);
    
    //player's erase is blocked, no restart on active block or cooldown
    if (this.behavior == AGGRESSIVE) {
      if (playerOverLayer(this.layer) == true) {
        let distance = dist(
          this.pos.x, this.pos.z,
          hoverTarget.x, hoverTarget.z
        );

        if (distance < 30 &&
            eraseBlockedTimer <= 0 &&
            blockCooldownTimer <= 0) {

          eraseBlockedTimer = 1.5;
          blockedSound.play();
          announce("An aggressive organism blocked your Erase.");
        }
      }
    }
  }
  //****************************************
  
  //form display****************************
  display() {
    if (this.playerMade == true) {
      this.displayPlayerForm();
    }
    else if (this.layer == GROUND) {
      this.displayGroundForm();
    }
    else {
      this.displaySkyForm();
    }
  }
  //****************************************
  
  // ground form ***************************
  displayGroundForm() {
    pg3d.push();
    pg3d.translate(this.pos.x, 0, this.pos.z);
    
    let sway = sin(simTime * 1.8 + this.seed) * 2;
    
    let heightValue = (34 + this.bodyScale * 16) * min(1, 0.30 + this.age / 4.0);
    
    if (this.behavior == PASSIVE) {
      pg3d.stroke(116, 203, 139);
      pg3d.strokeWeight(3);
  
      pg3d.line(0, 0, 0, sway, -heightValue, 0);

      for (let i = 0; i < this.branches; i++) {
        let angle = TWO_PI * i / this.branches;
        let bx = cos(angle) * 12;
        let bz = sin(angle) * 12;
  
        pg3d.stroke(116, 203, 139);
        pg3d.strokeWeight(1.8);
        
        pg3d.line(sway *0.5, -heightValue *0.6, 0, bx, -heightValue * 0.78, bz);
        
        pg3d.push();
        pg3d.translate(bx, -heightValue *0.78, bz);
        
        pg3d.noStroke();
        pg3d.fill(183, 229, 181);
        pg3d.sphere(4.7);
  
        pg3d.pop();
      }
      
      pg3d.push();
      pg3d.translate(sway, -heightValue, 0);

      pg3d.noStroke();
      pg3d.fill(229, 237, 176);
      pg3d.sphere(8);

      pg3d.pop();
    }
    else if (this.behavior == PROACTIVE) {
      pg3d.stroke(95, 221, 205);
      pg3d.strokeWeight(3);

      pg3d.line(0, 0, 0, sway + 8, -heightValue, 0);

      pg3d.line(sway, -heightValue * 0.5, 0, -20, -heightValue * 0.8, -8);

      pg3d.line(sway, -heightValue * 0.6, 0, 17, -heightValue * 0.9, 9);

      pg3d.push();
      pg3d.translate(sway + 8, -heightValue, 0);

      pg3d.noStroke();
      pg3d.fill(139, 241, 215);
      pg3d.sphere(8);

      pg3d.pop();
    }
    else {
      pg3d.stroke(235, 113, 158);
      pg3d.strokeWeight(4);

      pg3d.line(0, 0, 0, sway, -heightValue, 0);
      pg3d.line(0, -20, 0, -25, -40, -10);
      pg3d.line(0, -30, 0, 23, -55, 12);

      pg3d.push();
      pg3d.translate(sway, -heightValue, 0);
      pg3d.rotateZ(0.35);

      pg3d.noStroke();
      pg3d.fill(246, 137, 173);
      pg3d.box(14, 20, 12);

      pg3d.pop();
    }

    pg3d.pop();
  }
  //****************************************
  
  //sky form ********************************
  displaySkyForm() {
    // guide to show form is in sky
    pg3d.stroke(152, 223, 228, 42);
    pg3d.strokeWeight(1);
    
    pg3d.line(this.pos.x, this.pos.y, this.pos.z, this.pos.x, 0, this.pos.z);
    
    pg3d.push();
    pg3d.translate(this.pos.x, this.pos.y, this.pos.z);
    
    if (this.behavior == PASSIVE) {
      pg3d.push();
      pg3d.rotateX(HALF_PI);
  
      pg3d.noFill();
      pg3d.stroke(155, 232, 228, 90);
      pg3d.strokeWeight(1.3);
  
      pg3d.ellipse(0, 0, 34, 34);
  
      pg3d.pop();
  
      pg3d.noStroke();
      pg3d.fill(174, 225, 213);
      pg3d.sphere(10 * this.bodyScale);
    }
    else if (this.behavior == PROACTIVE) {
      let flutter = sin(simTime * 4 + this.seed);

      pg3d.noStroke();
      pg3d.fill(126, 230, 218);
      pg3d.sphere(9);

      for (let side = -1; side <= 1; side = side + 2) {
        pg3d.push();

        pg3d.translate(side * 19, flutter * 3, 0);
        pg3d.rotateZ(side * flutter * 0.2);

        pg3d.fill(169, 242, 233);
        pg3d.box(28, 3, 12);

        pg3d.pop();
      }
    }
     else {
      pg3d.rotateY(simTime + this.seed);

      pg3d.noStroke();
      pg3d.fill(237, 125, 168);
      pg3d.box(16, 14, 16);

      pg3d.stroke(255, 161, 191);
      pg3d.strokeWeight(2.5);

      for (let i = 0; i < 6; i++) {
        let angle = TWO_PI * i / 6;

        pg3d.line(0, 0, 0, cos(angle) * 30, sin(angle * 2) * 12, sin(angle) * 30);
      }
    }

    pg3d.pop();
  }
  //*****************************************
  
  //Player made *****************************
  displayPlayerForm() {
    pg3d.push();
    pg3d.translate(this.pos.x, this.pos.y, this.pos.z);

    pg3d.noStroke();

    if (this.layer == GROUND) {
      pg3d.push();
      pg3d.translate(0, -22, 0);
      pg3d.fill(235, 174, 91);
      pg3d.box(16, 36, 16);
      pg3d.pop();

      pg3d.push();
      pg3d.translate(0, -45, 0);
      pg3d.fill(255, 226, 160);
      pg3d.box(24, 10, 24);
      pg3d.pop();

    } else {
      pg3d.fill(235, 174, 91);
      pg3d.box(22, 22, 22);

      pg3d.push();
      pg3d.rotateY(PI / 4);
      pg3d.fill(255, 226, 160);
      pg3d.box(30, 4, 30);
      pg3d.pop();
    }

    pg3d.pop();
  }
  //*****************************************
}
//*****************************************End class

// ===============ECOSYSTEM===================

// world presence *********************************
function worldPresence() {
  let total = 0;

  for (let form of forms) {
    if (form.layer == GROUND) {
      total = total + 1.0;
    } 
    else {
      total = total + 0.75;
    }
  }

  total = total / 96.0;

  return constrain(total, 0, 1);
}
//***************************************End function

//density ******************************************
function localDensity(x, z, radius) {
  let total = 0;
  
  for (let form of forms) {
    let distance = dist(x, z, form.pos.x, form.pos.z);
    
    if (distance < radius) {
      total++;
    }
  }
  
  let result = total/10.0;
  
  return constrain (result, 0, 1);
}
//***************************************End function

// ================== HELPERS=======================

//random ground position ********************************
function randomGroundPosition() {
  let x = random(-HALF_WORLD + 20, HALF_WORLD - 20);
  let z = random(-HALF_WORLD + 20, HALF_WORLD - 20);

  return new p5.Vector(x, 0, z);
}
//*****************************************End function

//keep inside world **********************************
function keepInsideWorld(point) {
  point.x = constrain(
    point.x,
    -HALF_WORLD + 13,
    HALF_WORLD - 13
  );

  point.z = constrain(
    point.z,
    -HALF_WORLD + 13,
    HALF_WORLD - 13
  );
}
//**************************************End function

//random sky position *******************************
function randomSkyPosition() {
  let x = random(-HALF_WORLD + 25, HALF_WORLD - 25);
  let y = random(-155, -55);
  let z = random(-HALF_WORLD + 25, HALF_WORLD - 25);

  return new p5.Vector(x, y, z);
}
//***************************************End function

//open ground spot *********************************
function findOpenGroundSpot(centerX, centerZ, range) {
   for (let i = 0; i < 20; i++) {
    let x = centerX + random(-range, range);
    let z = centerZ + random(-range, range);

    x = constrain(x, -HALF_WORLD + 15, HALF_WORLD - 15);
    z = constrain(z, -HALF_WORLD + 15, HALF_WORLD - 15);

    let p = new p5.Vector(x, 0, z);
    
    if (groundSpaceFree(p,20) == true) {
      return p;
    }
  }
  return null;
}
//****************************************End function

//count forms ***************************************
function countForms(layer) {
  let total = 0;

  for (let form of forms) {
    if (form.layer == layer) {
      total++;
    }
  }

  return total;
}
//**************************************************

// ===================== PLAYER TOOLS ==========================

// key press*************************************************
function keyPressed() {
  startBackgroundMusic();
  
  if (key == '1') {
    tool = TOOL_ADD;
    announce("Add selected. Click either map.");
  }

  if (key == '2') {
    tool = TOOL_ERASE;
    announce("Erase selected.");
  }

  if (key == '3') {
    tool = TOOL_POKE;
    announce("Poke selected. Use Ground Map.");
  }
}
//*************************************************End function

//mouse press **********************************************
function mousePressed() {
  startBackgroundMusic();
  
  let layer;
  let point;

  if (mouseIsOverMap(GROUND) == true) {
    layer = GROUND;
    point = mapMouseToWorld(GROUND);

  } else if (mouseIsOverMap(SKY) == true) {
    layer = SKY;
    point = mapMouseToWorld(SKY);

  } else {
    return;
  }

  selectedPoint = point.copy();
  selectedLayer = layer;
  hasSelection = true;

  useToolAt(layer, point);
  checkPhaseChanges();
}
//**********************************************End function

//use tool ************************************************
function useToolAt(layer, point) {
  if (tool == TOOL_ADD) {
    placePlayerForm(layer, point);

  } else if (tool == TOOL_ERASE) {
    eraseNearest(layer, point);

  } else if (tool == TOOL_POKE) {
    if (layer == GROUND) {
      pokeNearestAgent(point);
    } else {
      announce("Life and Death are on Ground Map");
    }
  }
}
//*********************************************End function

//place player form *************************************
function placePlayerForm(layer, point) {
  if (forms.length >= MAX_FORMS) {
    announce("The world has reached its form limit");
    return;
  }

  let p = point.copy();
  keepInsideWorld(p);

  if (layer == GROUND) {
    p.y = 0;

    if (groundSpaceFree(p, 20) == false) {
      announce("That ground position is crowded");
      return;
    }

  } else {
    p.y = SKY_PLACE_Y;
  }

  forms.push(new Form(p, layer, PASSIVE, true));
  addSound.play();

  deathPressure = deathPressure + 0.04;
  deathPressure = constrain(deathPressure, 0, 1);

  if (layer == GROUND) {
    announce("Player added ground organism");
  } else {
    announce("Player added sky organism");
  }
}
//********************************************End function


//erase **********************************************
function eraseNearest(layer, point) {
  if (eraseBlockedTimer > 0) {
    announce("Erase is temporarily blocked");
    return;
  }

  let selected = -1;
  let closest = 30;

  for (let i = 0; i < forms.length; i++) {
    let form = forms[i];

    if (form.layer == layer) {
      let distance = dist(point.x, point.z, form.pos.x, form.pos.z);

      if (distance < closest) {
        closest = distance;
        selected = i;
      }
    }
  }

  if (selected >= 0) {
    let form = forms[selected];

    if (form.playerMade == false) {
      lifePressure = lifePressure + 0.07;
      lifePressure = constrain(lifePressure, 0, 1);
    }

    forms.splice(selected, 1);
    eraseSound.play();
    announce("Organism erased");

  } else {
    announce("No organism is close to that location");
  }
}
// *******************************************End function

//poke agent ********************************************
function pokeNearestAgent(point) {
  let lifeDistance = dist(point.x, point.z, life.pos.x, life.pos.z);

  let deathDistance = dist(point.x, point.z, death.pos.x, death.pos.z);

  if (lifeDistance > 42 && deathDistance > 42) {
    announce("Click closer to an agent");
    return;
  }

  if (lifeDistance < deathDistance) {
    life.poke(point);
    pokeSound.play();
    announce("Player interrupted Life");

  } else {
    death.poke(point);
    pokeSound.play();
    announce("Player interrupted Death");
  }
}
// *************************************End function

//phase changes **************************************
function checkPhaseChanges() {
  if (life.phase == 0 && lifePressure >= 0.24) {
    life.phase = 1;
    announce("Life now creates evasive organisms.");
  }

  if (life.phase == 1 && lifePressure >= 0.56) {
    life.phase = 2;
    announce("Life now creates aggressive organisms.");
  }

  if (death.phase == 0 && deathPressure >= 0.24) {
    death.phase = 1;
    announce("Death now removes younger organisms.");
  }

  if (death.phase == 1 && deathPressure >= 0.55) {
    death.phase = 2;
    death.burstCooldown = 4;
    announce("Death now uses destruction bursts.");
  }
}
//*****************************************End function

//announce ****************************************
function announce(message) {
  notice = message;
  noticeTimer = 5;
}
//*****************************************end function

//ground space free*********************************
function groundSpaceFree(point, range) {
  for (let form of forms) {
    if (form.layer == GROUND) {
      let distance = dist(
        point.x, point.z,
        form.pos.x, form.pos.z
      );

      if (distance < range) {
        return false;
      }
    }
  }

  return true;
}
//***************************************************

//player over layer **********************************
function playerOverLayer(layer) {
  if (layer == GROUND && hoveringGround == true) {
    return true;
  }

  if (layer == SKY && hoveringSky == true) {
    return true;
  }

  return false;
}
//****************************************************

// ===================== TOOL FEEDBACK ==========================

function drawToolFeedback() {
  noStroke();
  fill(8, 12, 21, 230);

  rect(18, height - 130, 730, 110, 10);

  fill(235);
  textSize(16);

  text( "1: Add   2: Erase   3: Poke", 34, height - 104);

  let toolName = "";

  if (tool == TOOL_ADD) {
    toolName = "ADD: click Ground Map or Sky Map";
  } 
  else if (tool == TOOL_ERASE) {
    toolName = "ERASE: click an organism";
  } 
  else {
    toolName = "POKE: use Ground Map";
  }

  text("Current tool: " + toolName, 34, height - 82);

  if (eraseBlockedTimer > 0) {
    fill(255, 144, 180);

    text("Erase blocked: " +
      nf(eraseBlockedTimer, 0, 1) +
      " seconds", 34, height - 60);
  } 
  else if (blockCooldownTimer > 0) {
    fill(165, 235, 190);

    text("Erase available. Next block allowed in: " +
      nf(blockCooldownTimer, 0, 1) +
      " seconds", 34, height - 60);
  }

  if (noticeTimer > 0) {
    fill(235);
    text(notice, 34, height - 38);
  }
}