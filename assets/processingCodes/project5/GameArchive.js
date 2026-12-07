//Variables======================================

let gameTable;

let minYear = 1991;
let maxYear = 2026;

let timeLeft = 100;
let timeRight = 1300;
let timeY = 400;

//Time line year font
let textYears;

let maxGamesInOneYear = 1;

//for controller color
let genreColumn = "primary_genre";

// to help with icon placement to avoid collisions
let upperControllerX = [];
let upperControllerY = [];
let upperControllerSize = [];

let lowerControllerX = [];
let lowerControllerY = [];
let lowerControllerSize = [];

//for the information sharing===========
//hover data lists
let controllerHoverX = [];
let controllerHoverY = [];
let controllerHoverSize = [];
let controllerHoverYear = [];

// for determining which controller is being hovered over
let hoveredYear = -1;

// fonts for information
let tipTitleFont;
let tipTextFont;
let tipSmallFont;

//column names
let titleColumn = "title";
let ratingColumn = "rating";

//for fuller details
let selectedYear = -1;

// Detail-page scrolling
let detailScroll = 0;
let detailContentHeight = 0;

// Saved locations for game cards on the detail page
let detailGameIndices = [];
let detailCardX = [];
let detailCardY = [];
let detailCardW = [];
let detailCardH = [];

// The game currently under the mouse on the detail page
let hoveredDetailGame = null;

// Readable dataset columns for the game-detail hover panel
let genresColumn = "genre_names";
let playtimeColumn = "playtime";
let reviewCountColumn = "review_count";
let summaryColumn = "summary";

//for the summary
let summaryScroll = 0;
let summaryContentHeight = 0;

//load the table before setup runs
function preload() {
  gameTable = loadTable("game_archive_completed_release_years.csv", "csv", "header");
}

//setup===========================================
function setup() {
  createCanvas(1400, 900);
  
  //load specific text font
  textYears = {name: "Verdana, sans-serif", size: 20, style: NORMAL};
  
  //tip/hover information fonts
  tipTitleFont = {name: "Verdana, sans-serif", size: 22, style: BOLD};
  tipTextFont = {name: "Verdana, sans-serif", size: 15, style: NORMAL};
  tipSmallFont = {name: "Verdana, sans-serif", size: 12, style: NORMAL};
  
  //finding the max num of games in one year
  maxGamesMade();
  
}

//draw=====================================================
function draw() {
  background(28, 2, 27);
  if (selectedYear != -1) {
    drawYearDetail(selectedYear);
    return;
  }
  
  drawHeader();
  createTimeline();  
  drawLegend();
  
  //hovered information
  hoveredYear = getHoveredYear();
  
  //redraws highlight
  if (hoveredYear != -1) {
    circleSelectedController(hoveredYear);
    drawYearOverview(hoveredYear);
  }
  
}

//Font + clip helpers (p5.js replacements for createFont / clip) =====================

//applies one of the font objects made in setup
function useFont(f) {
  textFont(f.name, f.size);
  textStyle(f.style);
}

//limits drawing to a rectangle until endClipRegion() is called
function clipRegion(x, y, w, h) {
  push();
  drawingContext.beginPath();
  drawingContext.rect(x, y, w, h);
  drawingContext.clip();
}

function endClipRegion() {
  pop();
}

//Codes below =================================================

//================TIMELINE=======================

// create timeline ****************************
function createTimeline() {
  //clear
  upperControllerX.length = 0;
  upperControllerY.length = 0;
  upperControllerSize.length = 0;
  
  lowerControllerX.length = 0;
  lowerControllerY.length = 0;
  lowerControllerSize.length = 0;
  
  controllerHoverX.length = 0;
  controllerHoverY.length = 0;
  controllerHoverSize.length = 0;
  controllerHoverYear.length = 0;
  
  //function starts
  stroke(237, 249, 255, 160);
  strokeWeight(2);
  line(timeLeft, timeY, timeRight, timeY);
  strokeWeight(1); //return the stroke weight
  
  let yearsIncluded = [];
  
  //get years
  for (let row of gameTable.rows) {
    let year = row.getNum("release_year");
    
    //only add if not already in  the list
    if (!yearsIncluded.includes(year)) {
      yearsIncluded.push(year);
    }
  }
  
  yearsIncluded.sort((a, b) => a - b); //sort this
  
  //tick length will have an automatic lane selection - lane determines length
  let tickLengths = [35, 75, 115, 155];
  
  //map years to timeline
  for (let i = 0; i < yearsIncluded.length; i++) {
    let year = yearsIncluded[i];
    
    let x = map(year, minYear, maxYear, timeLeft, timeRight);
    
    //for switching tick marks
    let goesUp = i % 2 == 0;
    
    //for game controller
    let gameCount = getNumGameForYear(year);
    let controllerSize = map(gameCount, 1, maxGamesInOneYear, 16, 48);
    controllerSize = constrain(controllerSize, 16, 48);  
    let controllerGap = controllerSize * 1.2;
    
    // start with closest lane
    let tickLength = tickLengths[0];
    let controllerY;
    
    //try lanes
    for (let lane = 0; lane < tickLengths.length; lane++) {
    tickLength = tickLengths[lane];
  
      if (goesUp) {
        controllerY = timeY - tickLength - controllerGap - 20;
      } else {
        controllerY = timeY + tickLength + controllerGap + 20;
      }
  
      //stops when lane does not collide with previous controller of same side
      if(!controllerCollision(x, controllerY, controllerSize, goesUp)) {
        break;
      }
    }
    
    //for tick marks
    stroke(237, 249, 255, 120);
    strokeWeight(1); // reset per loop
    let labelOffset = 12;

    
    if (goesUp) {
      line(x, timeY, x, timeY - tickLength);
      fill(190, 220, 255);
      noStroke();
      textAlign(CENTER, BOTTOM);
      useFont(textYears);
      text(year, x, timeY - tickLength - labelOffset + 7);
      //section for controller
      controllerY = timeY - tickLength - controllerGap - 20;
      
    }
    else {
      line(x, timeY, x, timeY + tickLength);
      fill(190, 220, 255);
      noStroke();
      textAlign(CENTER, BOTTOM);
      useFont(textYears);
      text(year, x, timeY + tickLength + labelOffset + 10);
      //section for controller
      controllerY = timeY + tickLength + controllerGap + 10;
    }
    
    drawGameController(x, controllerY, controllerSize, year);
    
    // Save every controller for mouse-hover detection
    controllerHoverX.push(x);
    controllerHoverY.push(controllerY);
    controllerHoverSize.push(controllerSize);
    controllerHoverYear.push(year);
    
    //save controller locations for comparision
    if (goesUp) {
      upperControllerX.push(x);
      upperControllerY.push(controllerY);
      upperControllerSize.push(controllerSize);

    } else {
      lowerControllerX.push(x);
      lowerControllerY.push(controllerY);
      lowerControllerSize.push(controllerSize);
    }
  }
}
//******************************************** end create Timeline

//================CONTROLLER SPECIFIC=======================

// create game controller ****************************************
function drawGameController(centerX, centerY, size, year) {
   push();
   
   translate(centerX, centerY); // move center - specific to year
   
   //controller proportions
   let bodyWidth = size * 2.0;
   let bodyHeight = size * 0.95;
   
   fillWithGenre(year, bodyWidth, bodyHeight);
   
   //create silhouette outline
   noFill();
   stroke(237, 249, 255, 220);
   strokeWeight(2);
   beginShape();
   
   //left upper part starting point
   vertex(-bodyWidth * 0.45, -bodyHeight * 0.13);
    
   //left outside
   bezierVertex(
      -bodyWidth * 0.59, -bodyHeight * 0.03,
      -bodyWidth * 0.64, bodyHeight * 0.39,
      -bodyWidth * 0.58, bodyHeight * 0.70);

   //bottom of left grip
   bezierVertex(
      -bodyWidth * 0.54, bodyHeight * 0.98,
      -bodyWidth * 0.38, bodyHeight * 1.05,
      -bodyWidth * 0.25, bodyHeight * 0.89);

   //left grip curves inward
   bezierVertex(
      -bodyWidth * 0.16, bodyHeight * 0.76,
      -bodyWidth * 0.12, bodyHeight * 0.57,
      -bodyWidth * 0.06, bodyHeight * 0.51);

   //center notch
   bezierVertex(
      -bodyWidth * 0.02, bodyHeight * 0.60,
      bodyWidth * 0.02, bodyHeight * 0.60,
      bodyWidth * 0.06, bodyHeight * 0.51);

   //right grip curves outward
   bezierVertex(
      bodyWidth * 0.12, bodyHeight * 0.57,
      bodyWidth * 0.16, bodyHeight * 0.76,
      bodyWidth * 0.25, bodyHeight * 0.89);

   //bottom of right grip
   bezierVertex(
      bodyWidth * 0.38, bodyHeight * 1.05,
      bodyWidth * 0.54, bodyHeight * 0.98,
      bodyWidth * 0.58, bodyHeight * 0.70);

   //right outside
   bezierVertex(
      bodyWidth * 0.64, bodyHeight * 0.39,
      bodyWidth * 0.59, -bodyHeight * 0.03,
      bodyWidth * 0.45, -bodyHeight * 0.13);

   //right raised shoulder
   bezierVertex(
      bodyWidth * 0.42, -bodyHeight * 0.40,
      bodyWidth * 0.28, -bodyHeight * 0.51,
      bodyWidth * 0.17, -bodyHeight * 0.43);

   //flatter top bridge
   bezierVertex(
      bodyWidth * 0.08, -bodyHeight * 0.31,
      -bodyWidth * 0.08, -bodyHeight * 0.31,
      -bodyWidth * 0.17, -bodyHeight * 0.43);

   //left raised shoulder back to start
   bezierVertex(
      -bodyWidth * 0.28, -bodyHeight * 0.51,
      -bodyWidth * 0.42, -bodyHeight * 0.40,
      -bodyWidth * 0.45, -bodyHeight * 0.13);

   endShape(CLOSE);
   pop();
  
}
//*******************************************end game controller

// fill genre *********************************
function fillWithGenre(year, bodyWidth, bodyHeight) {
  let genreCounts = getGenreCountsForYear(year);
  let genres = Object.keys(genreCounts);
  
  //sorts genre from biggest to smallest
  sortGenresByDescending(genres, genreCounts);
  
  let smallestScale = 0.40; //accounts for matching fills
  
  for (let i = 0; i < genres.length; i++) {
    let layerScale;

    if (genres.length == 1) {
      layerScale = 1.0;
    } else {
      layerScale = map(i, 0, genres.length - 1, 1.0, smallestScale);
    }

    drawGenre(0, 0, bodyWidth * layerScale, bodyHeight * layerScale, getGenreColor(genres[i]));
  }
  
}
// ****************************************End genre fill

// drawGenre ***********************************************
function drawGenre(centerX, centerY, bodyWidth, bodyHeight, fillColor) {
  push();
  translate(centerX, centerY);
  
  //fill based on genre
  noStroke();
  fill(fillColor);
  
  //shape, pretty much the same as the other controller, Code is same
  beginShape();
  
  //left upper part starting point
   vertex(-bodyWidth * 0.45, -bodyHeight * 0.13);
    
   //left outside
   bezierVertex(
      -bodyWidth * 0.59, -bodyHeight * 0.03,
      -bodyWidth * 0.64, bodyHeight * 0.39,
      -bodyWidth * 0.58, bodyHeight * 0.70);

   //bottom of left grip
   bezierVertex(
      -bodyWidth * 0.54, bodyHeight * 0.98,
      -bodyWidth * 0.38, bodyHeight * 1.05,
      -bodyWidth * 0.25, bodyHeight * 0.89);

   //left grip curves inward
   bezierVertex(
      -bodyWidth * 0.16, bodyHeight * 0.76,
      -bodyWidth * 0.12, bodyHeight * 0.57,
      -bodyWidth * 0.06, bodyHeight * 0.51);

   //center notch
   bezierVertex(
      -bodyWidth * 0.02, bodyHeight * 0.60,
      bodyWidth * 0.02, bodyHeight * 0.60,
      bodyWidth * 0.06, bodyHeight * 0.51);

   //right grip curves outward
   bezierVertex(
      bodyWidth * 0.12, bodyHeight * 0.57,
      bodyWidth * 0.16, bodyHeight * 0.76,
      bodyWidth * 0.25, bodyHeight * 0.89);

   //bottom of right grip
   bezierVertex(
      bodyWidth * 0.38, bodyHeight * 1.05,
      bodyWidth * 0.54, bodyHeight * 0.98,
      bodyWidth * 0.58, bodyHeight * 0.70);

   //right outside
   bezierVertex(
      bodyWidth * 0.64, bodyHeight * 0.39,
      bodyWidth * 0.59, -bodyHeight * 0.03,
      bodyWidth * 0.45, -bodyHeight * 0.13);

   //right raised shoulder
   bezierVertex(
      bodyWidth * 0.42, -bodyHeight * 0.40,
      bodyWidth * 0.28, -bodyHeight * 0.51,
      bodyWidth * 0.17, -bodyHeight * 0.43);

   //flatter top bridge
   bezierVertex(
      bodyWidth * 0.08, -bodyHeight * 0.31,
      -bodyWidth * 0.08, -bodyHeight * 0.31,
      -bodyWidth * 0.17, -bodyHeight * 0.43);

   //left raised shoulder back to start
   bezierVertex(
      -bodyWidth * 0.28, -bodyHeight * 0.51,
      -bodyWidth * 0.42, -bodyHeight * 0.40,
      -bodyWidth * 0.45, -bodyHeight * 0.13);

   endShape(CLOSE);
   pop();
}
//***********************************************END draw genre

//================HOVER/INFORMATION=======================

// get hovered year ****************************************
function getHoveredYear() {
  let foundYear = -1;
  
  for (let i = 0; i < controllerHoverYear.length; i++) {
    let x = controllerHoverX[i];
    let y = controllerHoverY[i];
    let size = controllerHoverSize[i];
   
    //hit box area --> specific to an ellipse
    let hitWidth = size * 1.40;
    let hitHeight = size * 0.95;
    
    let normalizedX = (mouseX - x) / hitWidth;
    let normalizedY = (mouseY - y) / hitHeight;
    
    //inside an ellipse if its less than 1
    if (normalizedX * normalizedX + normalizedY * normalizedY <= 1) {
      foundYear = controllerHoverYear[i];
    }
  }
  return foundYear; //return here
}

//*********************************End get hovered year function

//draw the glow for selected controller ************************
function circleSelectedController(year) { //creates a glow ellipse
  for (let i = 0; i < controllerHoverYear.length; i++) {
    if (controllerHoverYear[i] == year) {
      let x = controllerHoverX[i];
      let y = controllerHoverY[i];
      let size = controllerHoverSize[i];

      noFill();
      stroke(255, 255, 255, 220);
      strokeWeight(2);
      ellipse(x, y + size * 0.18, size * 2.9, size * 2.1);

      noStroke();
      fill(255, 255, 255, 30);
      ellipse(x, y + size * 0.18, size * 2.9, size * 2.1);

      break;
    }
  }
}
//**************************************End circle selected controller

//draw year overview **************************************
function drawYearOverview(year) {
  let panelW = 445;
  let panelH = 420;
  let margin = 25;
  
  //default will be right
  let panelX = width - panelW - margin;
  let panelY = 35;
  
  //if mouse is on the right, place left
  if(mouseX > width *0.62) {
    panelX =margin;
  }
  
  //layered --> transparenecy
  noStroke();
  fill(8, 14, 38, 238);
  rect(panelX, panelY, panelW, panelH, 14);

  // outer border
  noFill();
  stroke(149, 215, 255, 130);
  strokeWeight(1);
  rect(panelX, panelY, panelW, panelH, 14);

  let leftX = panelX + 24;
  let rightX = panelX + 245;
  let currentY = panelY + 34;

  // Header
  fill(232, 244, 255);
  noStroke();
  textAlign(LEFT, BASELINE);
  useFont(tipTitleFont);
  text("YEAR " + year, leftX, currentY);

  currentY += 25;
  fill(126, 204, 255);
  useFont(tipSmallFont);
  text("CONTROLLER ARCHIVE RECORD", leftX, currentY);

  currentY += 40;

  // Year statistics
  let gameCount = getNumGameForYear(year);
  let averageRating = getAverageRatingForYear(year);
  
  //game count format
  fill(235, 242, 250);
  useFont(tipTextFont);
  text("Games represented: " + gameCount, leftX, currentY);

  currentY += 28;
  
  //rating format
  if (averageRating >= 0) {
    text("Average rating: " + nf(averageRating, 0, 1) + " / 100", leftX, currentY);
  } else { //only if it dosent find any ratings
    fill(180, 190, 205);
    text("Average rating: unavailable", leftX, currentY);
  }
  
  currentY += 48;
  
  // Section headings
  fill(126, 204, 255);
  useFont(tipTextFont);
  text("GENRES", leftX, currentY);
  text("TOP-RATED GAME", rightX, currentY);

  currentY += 29;

  let genreCounts = getGenreCountsForYear(year);
  let genres = Object.keys(genreCounts);
  sortGenresByDescending(genres, genreCounts);
  
  //limit genre amounht to avoid overcrowding
  let maxGenresToShow = min(genres.length, 4);
  
  for (let i = 0; i < maxGenresToShow; i++) {
    let genre = genres[i];
    let count = genreCounts[genre];

    // color point
    noStroke();
    fill(getGenreColor(genre));
    ellipse(leftX + 7, currentY - 5, 12, 12);

    // genre count
    fill(235, 242, 250);
    useFont(tipSmallFont);
    text(genre.toUpperCase() + ": " + count, leftX + 22, currentY);
    
    // Best-rated game for that genre in this year
    let topGame = getTopRatedGameForGenreAndYear(year, genre);
    let displayTitle = shortenText(topGame, 25);

    fill(220, 228, 238);
    useFont(tipSmallFont);
    text(displayTitle, rightX, currentY);

    currentY += 29;
  }
 
  //if year has more genres than what is shown
  if (genres.length > maxGenresToShow) {
    fill(170, 184, 204);
    useFont(tipSmallFont);
    text("+" + (genres.length - maxGenresToShow) + " more genres", leftX, currentY);
  }
}
//************************************End year overview function

//=============MOUSE INTERACTIONS===============

// mouse press**************************************************
function mousePressed() {
  // If the detail page is open, check whether Back was clicked.
  if (selectedYear != -1) {
    if (mouseButton == LEFT &&
        mouseX >= 36 && mouseX <= 245 &&
        mouseY >= 27 && mouseY <= 75) {
      selectedYear = -1;
    }
    return;
  }

  // Otherwise, check whether a timeline controller was clicked.
  if (mouseButton == LEFT) {
    let clickedYear = getHoveredYear();

    if (clickedYear != -1) {
      selectedYear = clickedYear;
      detailScroll = 0; // Start the new year's list at the top
      summaryScroll = 0; //resets summary as well
    }
  }
}
//***************************************End Mouse press function

//Mouse wheel**********************************************
function mouseWheel(event) {
  if (selectedYear == -1) {
    return;
  }

  let amount = event.delta * 0.35; //about 35 per mouse-wheel notch

  // Scroll the summary when the mouse is over the right panel.
  if (mouseX >= 880 && mouseX <= width - 55 &&
      mouseY >= 185 && mouseY <= height - 35 &&
      hoveredDetailGame != null) {

    let panelY = 185;
    let panelH = height - panelY - 35;

    let maxSummaryScroll = max(0, summaryContentHeight - (panelH - 350));

    summaryScroll = constrain(summaryScroll + amount, 0, maxSummaryScroll);
      }
  // Scroll the game list when the mouse is over the left area.
  else if (mouseX >= 55 && mouseX <= 850 &&
           mouseY >= 185 && mouseY <= height - 35) {

    let listH = height - 185 - 35;
    let maxListScroll = max(0, detailContentHeight - listH);

    detailScroll = constrain(detailScroll + amount, 0, maxListScroll);
  }

  //stop the web page itself from scrolling while the mouse is over the canvas
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    return false;
  }
}
//*****************************************End mousewheel


//================TITLE(HEADER)/LEGEND==================

//header**************************************************
function drawHeader() {
  textAlign(LEFT, BASELINE);
  noStroke();
  fill(237, 249, 255);
  useFont(tipTitleFont);
  text("GAME ARCHIVE: THE CONTROLLER TIMELINE", 55, 48);
  fill(161, 198, 224);
  useFont(tipTextFont);
  text("Hover over a controller to see an overview. Click a controller to see full details for that year.", 55, 76);
  fill(151, 164, 186);
  useFont(tipSmallFont);
  text("Controller size represents the number of games; colors represent genres.", 55, 98);
}
//**********************************************End Header

// draw legend************************************************
function drawLegend() {
  let legendGenres = [];
  
  for (let row of gameTable.rows) {
    let genre = row.getString(genreColumn);
    
    if(!legendGenres.includes(genre)) {
      legendGenres.push(genre);
    }
  }
  
  //legend variables for border
  let panelX = 55;
  let panelW = width - 110;
  let panelH = 144;
  let panelY = height - panelH - 25;
  
  //legend panel bavkground and border
  noStroke();
  fill(8, 14, 38, 228);
  rect(panelX, panelY, panelW, panelH, 14);

  noFill();
  stroke(149, 215, 255, 100);
  strokeWeight(1);
  rect(panelX, panelY, panelW, panelH, 14);
  
  //legend heading
  textAlign(LEFT, BASELINE);
  noStroke();
  fill(232, 244, 255);
  useFont(tipTextFont);
  text("GENRE KEY", panelX + 20, panelY + 27);

  fill(155, 181, 204);
  useFont(tipSmallFont);
  text("Colors in each controller show the genres released in that year.",
    panelX + 120, panelY + 26);
  
  //show genres in three rows, 5 columns
  let columns = 5;
  let maxGenresShown = 15;
  let shown = min(maxGenresShown, legendGenres.length);
  let cellWidth = (panelW - 40) / columns;

  for (let i = 0; i < shown; i++) {
    let genre = legendGenres[i];

    let column = i % columns;
    let row = Math.floor(i / columns);

    let x = panelX + 22 + column * cellWidth;
    let y = panelY + 53 + row * 27;

    noStroke();
    fill(getGenreColor(genre));
    ellipse(x + 6, y - 4, 13, 13);

    fill(228, 236, 246);
    useFont(tipSmallFont);
    text(shortenText(genre, 29), x + 19, y);
  }
}
//*********************************************End legend

//===============DETAILED PAGE=======================

// draw year detail ****************************************
function drawYearDetail(year) {
  drawDetailBackButton();

  // Page title
  noStroke();
  fill(232, 244, 255);
  textAlign(LEFT, BASELINE);
  useFont(tipTitleFont);
  text("YEAR " + year + " — GAME ARCHIVE", 55, 125);

  fill(155, 181, 204);
  useFont(tipSmallFont);
  text(
    "Browse games by primary genre. Hover over a game card to inspect its archive record. Scroll to explore.",
    55,
    151
  );

  // Left area holds the game list
  //Right area is for the hover panel.
  let listX = 55;
  let listY = 185;
  let listW = 795;
  let listH = height - listY - 35;

  drawDetailGameList(year, listX, listY, listW, listH);

  let newHoveredGame = getHoveredDetailGame();

  if (newHoveredGame != hoveredDetailGame) {
    summaryScroll = 0;
  }
  
  hoveredDetailGame = newHoveredGame;

  if (hoveredDetailGame != null) {
    drawDetailGame(hoveredDetailGame);
  } else {
    drawDetailInstructionsPanel();
  }
}
//***********************************************end year detail

//Back button ****************************************
function drawDetailBackButton() {
  noStroke();
  fill(8, 14, 38, 240);
  rect(36, 27, 210, 48, 10);

  noFill();
  stroke(149, 215, 255, 130);
  strokeWeight(1);
  rect(36, 27, 210, 48, 10);

  noStroke();
  fill(232, 244, 255);
  textAlign(LEFT, BASELINE);
  useFont(tipTextFont);
  text("<  BACK TO TIMELINE", 52, 57);
}
//*******************************************End back button function

// Detailed game list ***********************************************
function drawDetailGameList(year, listX, listY, listW, listH) {
  detailGameIndices.length = 0;
  detailCardX.length = 0;
  detailCardY.length = 0;
  detailCardW.length = 0;
  detailCardH.length = 0;

  let genresInYear = [];

  // Find the primary genres represented in this year
  for (let rowIndex = 0; rowIndex < gameTable.getRowCount(); rowIndex++) {
    let game = gameTable.getRow(rowIndex);

    if (game.getNum("release_year") == year) {
      let genre = game.getString(genreColumn);

      if (!genresInYear.includes(genre)) {
        genresInYear.push(genre);
      }
    }
  }

  let currentY = listY + 5;
  let cardH = 47;
  let cardGap = 8;

  // limits boundaries, using screen coordinates
  clipRegion(int(listX), int(listY), int(listW), int(listH));

  push();
  translate(0, -detailScroll);

  for (let genre of genresInYear) {
    // Genre heading
    noStroke();
    fill(getGenreColor(genre));
    rect(listX, currentY, 7, 28, 4);

    fill(191, 224, 249);
    textAlign(LEFT, BASELINE);
    useFont(tipTextFont);
    text(genre.toUpperCase(), listX + 17, currentY + 20);

    currentY += 39;

    // Draw every game in this year's primary-genre group
    for (let rowIndex = 0; rowIndex < gameTable.getRowCount(); rowIndex++) {
      let game = gameTable.getRow(rowIndex);

      if (game.getNum("release_year") == year &&
          game.getString(genreColumn) === genre) {

        drawDetailGameCard(game, listX, currentY, listW, cardH);

        // Save the index
        detailGameIndices.push(rowIndex);
        detailCardX.push(listX);
        detailCardY.push(currentY - detailScroll);
        detailCardW.push(listW);
        detailCardH.push(cardH);

        currentY += cardH + cardGap;
      }
    }

    currentY += 18;
  }

  detailContentHeight = currentY - listY;

  pop();
  endClipRegion();

  noFill();
  stroke(149, 215, 255, 70);
  strokeWeight(1);
  rect(listX, listY, listW, listH, 12);

  drawScrollbar(listX, listY, listW, listH);
}
//*****************************************End detailed game list

// Game Card *************************************************
function drawDetailGameCard(row, x, y, w, h) {
  let title = row.getString(titleColumn);
  let primaryGenre = row.getString(genreColumn);
  let rating = row.getNum(ratingColumn);
  let playtime = row.getNum(playtimeColumn);
  let reviews = row.getNum(reviewCountColumn);

  let isHovered =
    mouseX >= x && mouseX <= x + w &&
    mouseY >= y - detailScroll && mouseY <= y - detailScroll + h;

  // Card background changes slightly on hover --> showing hovered card
  noStroke();

  if (isHovered) {
    fill(31, 57, 91, 240);
  } else {
    fill(13, 22, 51, 225);
  }

  rect(x, y, w, h, 8);

  // Colored genre stripe
  fill(getGenreColor(primaryGenre));
  rect(x, y, 7, h, 8);

  // Game title
  fill(235, 242, 250);
  textAlign(LEFT, BASELINE);
  useFont(tipTextFont);
  text(shortenText(title, 60), x + 20, y + 21);

  // Compact metadata line
  fill(172, 193, 216);
  useFont(tipSmallFont);

  let data =
    "Rating: " + nf(rating, 0, 1) +
    "   •   Playtime: " + nf(playtime, 0, 1) + " h" +
    "   •   Reviews: " + nfc(reviews);

  text(data, x + 20, y + 39);
}
//************************************************End game card function

//specifc game detail******************************************
function getHoveredDetailGame() {
  let listX = 55;
  let listY = 185;
  let listW = 795;
  let listH = height - listY - 35;

  // Do not select cards that have scrolled outside the visible list.
  if (mouseX < listX || mouseX > listX + listW ||
      mouseY < listY || mouseY > listY + listH) {
    return null;
  }

  for (let i = detailGameIndices.length - 1; i >= 0; i--) {
    let x = detailCardX[i];
    let y = detailCardY[i];
    let w = detailCardW[i];
    let h = detailCardH[i];

    if (mouseX >= x && mouseX <= x + w &&
        mouseY >= y && mouseY <= y + h) {

      let rowIndex = detailGameIndices[i];
      return gameTable.getRow(rowIndex);
    }
  }

  return null;
}
//******************************************End game detail function

// draw the detail game ***********************************************
function drawDetailGame(row) {
  let panelX = 880;
  let panelY = 185;
  let panelW = width - panelX - 55;
  let panelH = height - panelY - 35;

  // Panel background
  noStroke();
  fill(8, 14, 38, 244);
  rect(panelX, panelY, panelW, panelH, 14);

  noFill();
  stroke(149, 215, 255, 130);
  strokeWeight(1);
  rect(panelX, panelY, panelW, panelH, 14);

  let textX = panelX + 22;
  let currentY = panelY + 35;
  let textW = panelW - 44;

  let title = row.getString(titleColumn);
  let allGenres = row.getString(genresColumn);
  let primaryGenre = row.getString(genreColumn);
  let rating = row.getNum(ratingColumn);
  let playtime = row.getNum(playtimeColumn);
  let reviews = row.getNum(reviewCountColumn);
  let summary = row.getString(summaryColumn);

  // Title
  fill(232, 244, 255);
  noStroke();
  textAlign(LEFT, BASELINE);
  useFont(tipTitleFont);
  
  let titleHeight = wrappedText(title,textX, currentY, textW, 28, true);
  currentY += titleHeight + 16;

  // Primary genre badge
  fill(getGenreColor(primaryGenre));
  rect(textX, currentY - 15, 10, 17, 3);

  fill(165, 211, 247);
  useFont(tipSmallFont);
  text("PRIMARY GENRE", textX + 17, currentY - 2);

  fill(235, 242, 250);
  useFont(tipTextFont);
  text(primaryGenre, textX + 17, currentY + 18);

  currentY += 57;

  // Statistics
  fill(126, 204, 255);
  useFont(tipTextFont);
  text("ARCHIVE METRICS", textX, currentY);

  currentY += 26;
  fill(225, 234, 244);
  useFont(tipSmallFont);
  text("Rating: " + nf(rating, 0, 1) + " / 100", textX, currentY);

  currentY += 23;
  text("Playtime: " + nf(playtime, 0, 1) + " hours", textX, currentY);

  currentY += 23;
  text("Review count: " + nfc(reviews), textX, currentY);

  currentY += 39;

  // All genres
  fill(126, 204, 255);
  useFont(tipTextFont);
  text("ALL GENRES", textX, currentY);

  currentY += 24;
  fill(220, 228, 238);
  useFont(tipSmallFont);
  let genreTextHeight = wrappedText(allGenres, textX, currentY, textW, 18, true);
  currentY += genreTextHeight + 25;

  // Summary
  fill(126, 204, 255);
  useFont(tipTextFont);
  text("SUMMARY", textX, currentY);

  let summaryTop = currentY + 18;
  let summaryBottom = panelY + panelH - 20;
  let summaryViewHeight = max(0, summaryBottom - summaryTop);

  //uses full summary given by data set --> summary appears to be clipped somehow
  let fullSummary = summary;
  if (fullSummary == null || fullSummary.length == 0) {
    fullSummary = "No summary available.";
  }

  useFont(tipSmallFont);
  summaryContentHeight = wrappedText(summary, textX, 0, textW - 12, 18, false);
  let maxSummaryScroll = summaryContentHeight - summaryViewHeight + 18;

  if (maxSummaryScroll < 0) {
    maxSummaryScroll = 0;
  }

  summaryScroll = constrain(summaryScroll, 0, maxSummaryScroll);
  
  // Show only the part of the summary inside its area.
  clipRegion(int(textX), int(summaryTop), int(textW),int(summaryViewHeight));

  fill(220, 228, 238);
  textAlign(LEFT, BASELINE);
  wrappedText(summary,textX, summaryTop + 14 - summaryScroll, textW - 12, 18, true);
  
  endClipRegion();

}
//**************************************************End function

// insruction panel**************************************
function drawDetailInstructionsPanel() {
  let panelX = 880;
  let panelY = 185;
  let panelW = width - panelX - 55;
  let panelH = height - panelY - 35;

  noStroke();
  fill(8, 14, 38, 230);
  rect(panelX, panelY, panelW, panelH, 14);

  noFill();
  stroke(149, 215, 255, 100);
  strokeWeight(1);
  rect(panelX, panelY, panelW, panelH, 14);

  fill(232, 244, 255);
  noStroke();
  textAlign(LEFT, BASELINE);
  useFont(tipTitleFont);
  text("SELECT A GAME", panelX + 24, panelY + 42);

  fill(172, 193, 216);
  useFont(tipTextFont);
  text("Hover over a game card to open", panelX + 24, panelY + 81);
  text("its complete archive record.", panelX + 24, panelY + 105);

  fill(126, 204, 255);
  useFont(tipSmallFont);
  text("The panel will show title, all genres, primary genre, rating,",
    panelX + 24, panelY + 157);
  
  text("playtime, review count, and the game summary.",
    panelX + 24, panelY + 179);
}
//*************************************************End function

// scroll bar ****************************************************
function drawScrollbar(listX, listY, listW, listH) {
  // No scrollbar if every game fits in the visble list
  if (detailContentHeight <= listH) {
    return;
  }

  let trackX = listX + listW - 9;
  let trackY = listY + 10;
  let trackH = listH - 20;
  let trackW = 4;

  // The visible fraction of the list determines the bar's height
  let visibleFraction = listH / detailContentHeight;
  let barHeight = max(30, trackH * visibleFraction);

  let maxScroll = detailContentHeight - listH;
  let barY = map(detailScroll, 0, maxScroll,
                     trackY, trackY + trackH - barHeight);

  // Scrollbar track
  noStroke();
  fill(90, 113, 141, 85);
  rect(trackX, trackY, trackW, trackH, 4);

  // Moving scrollbar thumb
  fill(126, 204, 255, 210);
  rect(trackX, barY, trackW, barHeight, 4);
}

//**************************************************End scroll bar

// helpers =============

// game count for a year***********************************
function getNumGameForYear(targetYear) {
  let count = 0;
  
  for (let row of gameTable.rows) {
    let gameYear = row.getNum("release_year");
    if (gameYear == targetYear) {
      count++;
    }
  }

  return count;
}
//***********************************************end game count

// max games for a year ***************************************
function maxGamesMade() {
    let yearsIncluded = [];

  for (let row of gameTable.rows) {
    let year = row.getNum("release_year");

    if (!yearsIncluded.includes(year)) {
      yearsIncluded.push(year);
    }
  }

  for (let year of yearsIncluded) {
    let count = getNumGameForYear(year);

    if (count > maxGamesInOneYear) {
      maxGamesInOneYear = count;
    }
  }
}
//******************************************End max game

// collision check function ********************************
function controllerCollision(newX, newY, newSize, goesUp) {
  //variables
  let savedX;
  let savedY;
  let savedSize;
 
  if (goesUp) {
    savedX = upperControllerX;
    savedY = upperControllerY;
    savedSize = upperControllerSize;
  } else {
    savedX = lowerControllerX;
    savedY = lowerControllerY;
    savedSize = lowerControllerSize;
  }

  for (let i = 0; i < savedX.length; i++) {
    let oldX = savedX[i];
    let oldY = savedY[i];
    let oldSize = savedSize[i];
    
    //safe width
    let safeHorizontalDistance  = newSize * 1.35 + oldSize * 1.35 + 12;
    
    //safe height
    let safeVerticalDistance = newSize + oldSize + 12;
    
    //too close
    let tooCloseHorizontally = abs(newX - oldX) < safeHorizontalDistance;
    let tooCloseVertically = abs(newY - oldY) < safeVerticalDistance;
    if (tooCloseHorizontally && tooCloseVertically) {
      return true;
    }
  }
  return false; 
}
//***************************************end collision function

// get years from table ********************************
function getYearsIncluded() {
  let yearsIncluded = [];
  
  for (let row of gameTable.rows) {
   let year = row.getNum("release_year");
   
   if (!yearsIncluded.includes(year)) {
    yearsIncluded.push(year); 
   }
  }
  
  yearsIncluded.sort((a, b) => a - b);
  
  return yearsIncluded; //return function here
}
// *******************************end years included function

//Get genre counts for year **********************************
function getGenreCountsForYear(targetYear) {
  let genreCounts = {};
  
  for (let row of gameTable.rows) {
    if (row.getNum("release_year") == targetYear) {
      let genre = row.getString(genreColumn);
      
      if (genreCounts.hasOwnProperty(genre)) {
        genreCounts[genre] += 1;
      } else {
        genreCounts[genre] = 1;
      }
    }
  }
  
  return genreCounts; //return here
}
//****************************************End genre count function

//descending sort for genre ***************************************
function sortGenresByDescending(genres, genreCounts) {
   for (let i = 0; i < genres.length - 1; i++) {
     for (let j = i + 1; j < genres.length; j++) {
       if (genreCounts[genres[i]] < genreCounts[genres[j]]) {
         let temp = genres[i];
         genres[i] = genres[j];
         genres[j] = temp;
       }
     }
   }
}
//*********************************************End genre descending sort

//genre colors***********************************************
function getGenreColor(genre) { //genre based from dataset "primary_genre"
  genre = genre.toLowerCase();

  if (genre.includes("adventure")) {
    return color(221, 164, 72);
  } 
  else if (genre.includes("fighting")) {
    return color(216, 81, 64);
  }
  else if (genre.includes("hack and slash")) {
    return color(65, 40, 61);
  }
  else if (genre.includes("music")) {
    return color(46, 71, 168);
  }
  else if (genre.includes("point-and-click")) {
    return color(71, 154, 90);
  }
  else if (genre.includes("puzzle")) {
    return color(29, 35, 33);
  }
  else if (genre.includes("racing")) {
    return color(133, 49, 40);
  }
  else if (genre.includes("real time strategy (rts)"))  {
    return color(103, 53, 245);
  }
  else if (genre.includes("role-playing (rpg)")) {
    return color(115, 194, 254);
  }
  else if (genre.includes("shooter")) {
    return color(254, 23, 204);
  }
  else if (genre.includes("simulator")) {
    return color(254, 255, 89);
  }
  else if (genre.includes("sport")) {
    return color(213, 233, 236);
  }
  else if (genre.includes("strategy")) {
    return color(198, 254, 193);
  }
  else if (genre.includes("platform")) {
    return color(255, 194, 250);
  }
  else { //if genre is unknown
    return color(144, 145, 146);
  }
}

//*****************************************End genre colors

//Top game for year and genre **************************
function getTopRatedGameForGenreAndYear(targetYear, targetGenre) {
  let bestTitle = "No title data"; //place holder
  let bestRating = -1; //placeholder
  
  for (let row of gameTable.rows) {
    let year = row.getNum("release_year");
    let genre = row.getString(genreColumn);

    if (year == targetYear && genre === targetGenre) {
      let rating = row.getNum(ratingColumn);
  
      if (rating > bestRating) {
        bestRating = rating;
        bestTitle = row.getString(titleColumn);
        }
      }
    }

  return bestTitle;
}

//****************************************end function

//get average rating for year*********************************
function getAverageRatingForYear(targetYear) {
  let ratingTotal = 0;
  let gameCount = 0;

  for (let row of gameTable.rows) {
    if (row.getNum("release_year") == targetYear) {
      ratingTotal += row.getNum(ratingColumn);
      gameCount++;
    }
  }

  if (gameCount == 0) { //avoids zero based division
    return -1;
  }

  return ratingTotal / gameCount;
}
//******************************************End average rating function

// shorten text to fit****************************************
function shortenText(title, maxCharacters) {
  if (title.length <= maxCharacters) {
    return title;
  }

  return title.substring(0, maxCharacters - 3) + "...";
}
//***************************************End shorten text function

//Wrapped text *************************************************
function wrappedText(words, x, y, maxWidth, lineHeight, shouldDraw) {
  let pieces = splitTokens(words, " ");
  let line = "";
  let lineCount = 0;

  for (let i = 0; i < pieces.length; i++) {
    let testLine;
    if (line.length == 0) {
      testLine = pieces[i];
    } 
    
    else {
      testLine = line + " " + pieces[i];
    }

    if (textWidth(testLine) > maxWidth && line.length > 0) {
      if (shouldDraw) {
        text(line, x, y + lineCount * lineHeight);
      }

      lineCount++;
      line = pieces[i];  
    } 
    
    else {
      line = testLine;
    }
  }

  if (line.length > 0) {
    if (shouldDraw) {
      text(line, x, y + lineCount * lineHeight);
    }
    lineCount++;
  }

  return lineCount * lineHeight;
}
//**********************************************End wrapped text function