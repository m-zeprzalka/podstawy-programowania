#include <iostream>
using namespace std;

int main()
{
    int a;
    int b;
    int c;
    cout << "Długości trzech desek: ";
    cin >> a >> b >> c;

    // Warunek trójkąta: trzy nierówności naraz, więc &&
    if (a + b > c && a + c > b && b + c > a)
    {
        cout << "Z tych desek zbijesz tarczę." << endl;
    }
    else
    {
        cout << "Te deski nie pasują." << endl;
    }
    return 0;
}
