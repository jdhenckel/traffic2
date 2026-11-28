# traffic2
plain js canvas simulation of urban traffic engineer

## Things todo, basic outline of the evolution of the project

**phase 1** - simple canvas, four roads forming a tic-tac-toe pattern, 10 locations (small circles) on the periphery, ten cars (one per location), each car it attempting to go to a random new location, and when it gets there is pauses for up to 3 seconds, and then drives to a new location. While driving, each car attempts to follow a road if possible, because the velocity on roads is faster. And if there is another car in the way, then it slows down to avoid an accident.

i think i need a camera class that handles events (zoom, pan) and returns a viewport, and can push/pop the ctx 

i think i need a world that contains all the roads, cars, and houses.

## Classes

**Camera**
**World**
**Road**
**Intersection**
**Car**
**Driver**
**House**
**Maths** - vectors etc
**Utils** - such as fileio, 
**Grid** - 2d spatial hash
**Device** - to handle input from various sources


