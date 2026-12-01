#include <iostream>
using namespace std;

int main()
{
    int zycie;
    cout << "Punkty życia: ";
    cin >> zycie;

    // Każde porównanie musi mieć swoją lewą stronę
    if (zycie > 0 && zycie < 100)
    {
        cout << "Bohater potrzebuje leczenia." << endl;
    }
    else
    {
        cout << "Leczenie niepotrzebne." << endl;
    }
    return 0;
}
