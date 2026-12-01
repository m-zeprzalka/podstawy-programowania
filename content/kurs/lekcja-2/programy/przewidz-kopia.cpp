#include <iostream>
using namespace std;

int main()
{
    int mieczGracza = 12;
    int mieczGoblina = mieczGracza;
    mieczGracza = 20;
    cout << mieczGracza << " " << mieczGoblina << endl;
    return 0;
}
