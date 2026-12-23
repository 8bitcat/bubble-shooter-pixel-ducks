@echo off
rem Som bygg_start.cmd men stannar vid den signerade ipa:n (laddas upp senare med ios-linux/asc-xtool.mjs ladda-upp).
rem   tools\bygg_utan.cmd <bygg:nr> <nr> <version>
cd /d D:\GamesProjects\bubble-shooter-pixel-ducks
echo %date% %time% bygg_utan.cmd %1 %2 %3 >> bygg-%3.log
"C:\Program Files\nodejs\node.exe" D:\GamesProjects\kontrolltorn\app\jobb\jobb.mjs kor %1 --agare "Bubble Shooter Pixel: Ducks" -- wsl.exe -d Ubuntu -- env BYGG_NR=%2 bash /mnt/d/GamesProjects/bubble-shooter-pixel-ducks/ios-linux/bygg.sh bubbleducks %3 --utan-uppladdning >> bygg-%3.log 2>&1
echo %date% %time% bygg_utan.cmd slut, kod %errorlevel% >> bygg-%3.log
