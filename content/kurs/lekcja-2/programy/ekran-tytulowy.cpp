// Ekran tytułowy gry: sam cout, nic więcej
#include <iostream>
using namespace std;

int main()
{
    // endl i \n kończą linię: kursor przechodzi na początek następnej
    cout << "+---------------------------+" << endl;
    cout << "|        LOCHY I SMOKI      |" << endl;
    cout << "|   tekstowa gra w C++      |" << endl;
    cout << "+---------------------------+" << endl;
    cout << "\n";
    cout << "Witaj w grze!\n";
    cout << "Przed tobą loch pełen goblinów.\n";
    return 0;
}
