# BehavePlus Errata

This file documents some of the errors discovered in BehavePlus v5.05 and v6 Beta.

## FBFM13 Herbaceous Fuels Use Live Stemwood Moisture Contents

Of the 13 FBFM13 fuel models, numbers 2, 4, 5, 7, and 10 have live herbaceous fuel. Beginning in BP v5, these loads were moved into the live stem class to prevent them from being treated as curable.  This caused the undesireable side effect that the surface fire model now applies the *live stem* fuel moisture content instead of the *live herb* moisture content to those fuel models.

To complicate matters, this change was only applied to fuel models 4, 5, 7, and 10, and *not* to fuel model 2.

Thus, when running comparison tests between the **wildfire-behavior** library and **BehavePlus**, we must either
- use the same fuel moisture content for live herb and stem fuels, or
- perform separate testing for FBFM13 fuel models 4, 5, 7, and 10.