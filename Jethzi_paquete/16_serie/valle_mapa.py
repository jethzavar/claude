# Mapa canónico del valle (base 320x180). Mismo en todas las escenas exteriores.
MOUNTAIN=[(150,112),(205,52),(225,66),(240,58),(300,112)]
MOUNTAIN_SHADE=[(205,52),(224,65),(224,112),(205,112)]
WATERFALL_X=(224,226);WATERFALL_TOP=66
HILLS=[(-40,92,140,140),(120,96,360,150)]
GROUND_Y=112
# casas: (x, y, techo); la de la polilla es la primera
HOUSES=[(10,90,'#5B3FA8'),(146,92,'#7A3E6A'),(258,94,'#3E6A7A')]
def house(d,x,y,roof,wall=(244,241,234),lit=False,hexc=None):
    shade=tuple(max(0,c-28) for c in wall)
    d.rectangle((x,y+6,x+22,y+26),fill=wall);d.rectangle((x+17,y+6,x+22,y+26),fill=shade)
    r=hexc(roof);rd=tuple(max(0,c-24) for c in r)
    d.polygon([(x-3,y+7),(x+11,y-4),(x+25,y+7)],fill=r);d.polygon([(x+11,y-4),(x+25,y+7),(x+11,y+7)],fill=rd)
    d.rectangle((x+3,y+11,x+10,y+17),fill=hexc('#FFE59A') if lit else hexc('#C7E8FF'))
    d.rectangle((x+14,y+16,x+19,y+26),fill=hexc('#8A6A4A'))
