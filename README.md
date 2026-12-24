# traffic2
plain js canvas simulation of urban traffic engineer

[CLICK TO OPEN](https://jdhenckel.github.io/traffic2/index.html)

## Things todo, basic outline of the evolution of the project

**phase 1** - simple canvas, four roads forming a tic-tac-toe pattern, 10 locations (small circles) on the periphery, ten cars (one per location), each car it attempting to go to a random new location, and when it gets there is pauses for up to 3 seconds, and then drives to a new location. While driving, each car attempts to follow a road if possible, because the velocity on roads is faster. And if there is another car in the way, then it slows down to avoid an accident.

i think i need a camera class that handles events (zoom, pan) and returns a viewport, and can push/pop the ctx 

i think i need a world that contains all the roads, cars, and houses.

## Classes

* **Camera**
* **World**
* **Road**
* **Intersection**
* **Car**
* **Driver**
* **House**
* **Maths** - vectors etc
* **Utils** - such as fileio, 
* **Grid** - 2d spatial hash
* **Device** - to handle input from various sources, mouse, xbox, etc

## USER INTERFACE

Main buttons
* Hamburger
* view mode
* edit mode
* file dialog ; settings
* play ; pause

View mode
* Pinch; wheel to zoom
* pinch; drag to Pan
* tap to select
* shift drag (one finger) to multi select
* show statistics

Edit mode
* same zoom-pan-select actions
* show editor
* edit mode - car, road, house

Car Editor
* Speed; direction; location
* appearance
* driver name
* size; weight; turn radius
* reliability; durability
* current damage

Drivers attributes 
* Name
* can see others (percent) 
* is visible
* can collide 
* follows roads 
* obeys speed limits, low; high
* speed 
* steering - fixed; auto; random
* field of view; distance view
* avoid collisions
* polite or aggressive
* Lane wandering
* distractability
 


Complex driver 
* Toggle multiple names
* frequency; duration

Standard drivers 
* Good; bad; typical
* random
* locked in
 

Settings
* Day; night

House editor
* Produces driver's
* going to house
* frequency
 
