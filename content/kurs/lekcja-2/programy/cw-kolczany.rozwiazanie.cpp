#include <iostream>
using namespace std;

int main()
{
    int strzaly;
    int pojemnosc;
    cout << "Ile masz strzał? ";
    cin >> strzaly;
    cout << "Ile strzał mieści kołczan? ";
    cin >> pojemnosc;

    // Ile razy pojemność mieści się w liczbie strzał i ile zostaje
    cout << "Pełne kołczany: " << strzaly / pojemnosc << endl;
    cout << "Luźne strzały: " << strzaly % pojemnosc << endl;
    return 0;
}
